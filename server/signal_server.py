#!/usr/bin/env python3
"""
Maxi Cart 2 — Zero-Dependency Python 3 WebSocket Signaling Relay
Run: python server/signal_server.py [port]
Then open MaxiCart2 with: ?signal=ws://YOUR_HOST:8787

Uses only Python 3 standard library (asyncio, hashlib, base64, json, urllib.parse).
Speaks the exact OPEN / OFFER / ANSWER / CANDIDATE / LEAVE / HEARTBEAT protocol used by js/net.js.
"""

import asyncio
import base64
import hashlib
import json
import secrets
import struct
import sys
from urllib.parse import parse_qs, urlparse

WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
CLIENTS = {}  # peer_id -> StreamWriter


def encode_ws_frame(text: str) -> bytes:
    payload = text.encode("utf-8")
    n = len(payload)
    if n < 126:
        header = bytes([0x81, n])
    elif n < 65536:
        header = struct.pack("!BBH", 0x81, 126, n)
    else:
        header = struct.pack("!BBQ", 0x81, 127, n)
    return header + payload


async def ws_send(writer: asyncio.StreamWriter, obj: dict) -> None:
    if writer.is_closing():
        return
    try:
        writer.write(encode_ws_frame(json.dumps(obj)))
        await writer.drain()
    except Exception:
        pass


async def read_ws_frame(reader: asyncio.StreamReader):
    hdr = await reader.readexactly(2)
    b0, b1 = hdr[0], hdr[1]
    opcode = b0 & 0x0F
    masked = (b1 & 0x80) != 0
    length = b1 & 0x7F
    if length == 126:
        length = struct.unpack("!H", await reader.readexactly(2))[0]
    elif length == 127:
        length = struct.unpack("!Q", await reader.readexactly(8))[0]
    mask_key = await reader.readexactly(4) if masked else b""
    data = bytearray(await reader.readexactly(length))
    if masked:
        for i in range(length):
            data[i] ^= mask_key[i & 3]
    return opcode, bytes(data)


async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    peer_id = None
    try:
        raw_req = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), timeout=10.0)
        lines = raw_req.decode("latin1").split("\r\n")
        req_parts = lines[0].split(" ")
        path = req_parts[1] if len(req_parts) >= 2 else "/"
        headers = {}
        for ln in lines[1:]:
            if ":" in ln:
                k, v = ln.split(":", 1)
                headers[k.strip().lower()] = v.strip()

        ws_key = headers.get("sec-websocket-key")
        if not ws_key:
            body = f"Maxi Cart 2 Python Signal Relay OK ({len(CLIENTS)} peers)\n".encode("utf-8")
            resp = (
                "HTTP/1.1 200 OK\r\n"
                "Content-Type: text/plain\r\n"
                "Access-Control-Allow-Origin: *\r\n"
                f"Content-Length: {len(body)}\r\n"
                "Connection: close\r\n\r\n"
            ).encode("latin1") + body
            writer.write(resp)
            await writer.drain()
            return

        accept = base64.b64encode(hashlib.sha1((ws_key + WS_GUID).encode("latin1")).digest()).decode("latin1")
        handshake = (
            "HTTP/1.1 101 Switching Protocols\r\n"
            "Upgrade: websocket\r\n"
            "Connection: Upgrade\r\n"
            f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
        ).encode("latin1")
        writer.write(handshake)
        await writer.drain()

        qs = parse_qs(urlparse(path).query)
        peer_id = (qs.get("id") or [f"p_{secrets.token_hex(4)}"])[0]
        if peer_id in CLIENTS:
            await ws_send(writer, {"type": "ID-TAKEN"})
            return

        CLIENTS[peer_id] = writer
        print(f"[+] Peer connected: {peer_id} ({len(CLIENTS)} online)")
        await ws_send(writer, {"type": "OPEN"})

        while True:
            opcode, data = await read_ws_frame(reader)
            if opcode == 0x8:  # Close
                break
            if opcode == 0x9:  # Ping -> Pong
                writer.write(bytes([0x8A, 0x00]))
                await writer.drain()
                continue
            if opcode == 0x1:  # Text JSON
                try:
                    msg = json.loads(data.decode("utf-8"))
                except Exception:
                    continue
                dst = msg.get("dst")
                if dst:
                    target = CLIENTS.get(dst)
                    if target:
                        msg["src"] = peer_id
                        await ws_send(target, msg)
                    else:
                        await ws_send(writer, {"type": "LEAVE", "src": dst})
    except (asyncio.IncompleteReadError, ConnectionError, asyncio.TimeoutError):
        pass
    finally:
        if peer_id and CLIENTS.get(peer_id) is writer:
            del CLIENTS[peer_id]
            print(f"[-] Peer disconnected: {peer_id} ({len(CLIENTS)} online)")
        try:
            writer.close()
            await writer.wait_closed()
        except Exception:
            pass


async def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
    server = await asyncio.start_server(handle_client, "0.0.0.0", port)
    print(f"Maxi Cart 2 Python Signal Relay listening on ws://0.0.0.0:{port}")
    print(f"Open MaxiCart2 with: ?signal=ws://<YOUR_LAN_IP>:{port}")
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nSignal Relay stopped.")
