/* Maxi Cart 2 — 4-Channel 16-Bit Web Audio API Soundtrack + Engine & Drift Screech Synth */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  function mtof(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  var THEMES = {
    title: {
      bpm: 142,
      leadWave: 'square', harmWave: 'triangle', bassWave: 'triangle',
      lead: [
        72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 81, 79, 0, 76, 72,
        77, 0, 81, 84, 83, 0, 79, 74, 72, 74, 76, 79, 84, 0, 88, 0
      ],
      harm: [
        64, 0, 67, 0, 72, 0, 67, 0, 65, 0, 69, 0, 67, 0, 64, 0,
        69, 0, 72, 0, 71, 0, 67, 0, 64, 0, 67, 0, 72, 0, 76, 0
      ],
      bass: [
        48, 0, 48, 55, 48, 0, 52, 55, 50, 0, 50, 57, 55, 0, 50, 43,
        53, 0, 53, 57, 55, 0, 55, 50, 48, 0, 55, 0, 48, 0, 55, 0
      ],
      drums: 'K.H.S.H.K.H.S.H.K.H.S.H.K.K.S.S.'
    },
    bark_park: {
      bpm: 154,
      leadWave: 'square', harmWave: 'triangle', bassWave: 'triangle',
      lead: [
        76, 79, 84, 0, 81, 79, 76, 0, 74, 77, 81, 79, 76, 0, 72, 0,
        76, 79, 84, 86, 88, 0, 84, 81, 79, 81, 83, 84, 79, 0, 76, 0,
        81, 0, 84, 81, 79, 0, 76, 72, 74, 77, 81, 79, 77, 74, 79, 0,
        84, 0, 83, 81, 79, 76, 72, 74, 76, 79, 83, 84, 84, 0, 0, 0
      ],
      harm: [
        64, 67, 72, 67, 69, 72, 67, 64, 65, 69, 72, 69, 64, 67, 60, 64,
        64, 67, 72, 74, 76, 72, 72, 69, 67, 69, 71, 72, 67, 71, 64, 67,
        69, 72, 76, 72, 67, 72, 64, 60, 65, 69, 72, 69, 65, 62, 67, 71,
        72, 67, 71, 69, 67, 64, 60, 62, 64, 67, 71, 72, 72, 67, 64, 0
      ],
      bass: [
        48, 55, 48, 55, 53, 57, 53, 57, 50, 57, 55, 59, 48, 55, 48, 55,
        48, 55, 52, 55, 53, 60, 53, 57, 55, 59, 55, 50, 48, 52, 55, 50,
        45, 52, 45, 52, 48, 55, 48, 52, 50, 57, 50, 57, 55, 59, 55, 50,
        48, 55, 52, 55, 53, 57, 50, 57, 55, 59, 55, 50, 48, 55, 48, 0
      ],
      drums: 'K.H.S.H.K.H.S.H.K.H.S.H.K.K.S.S.'
    },
    kitchen_tile: {
      bpm: 162,
      leadWave: 'square', harmWave: 'square', bassWave: 'triangle',
      lead: [
        77, 81, 84, 81, 86, 0, 84, 0, 82, 81, 79, 77, 79, 0, 72, 0,
        77, 81, 84, 86, 89, 0, 86, 84, 82, 81, 79, 81, 77, 0, 0, 0,
        82, 0, 86, 82, 81, 0, 84, 81, 79, 81, 82, 84, 86, 0, 84, 0,
        89, 88, 86, 84, 82, 81, 79, 77, 79, 84, 82, 79, 77, 0, 0, 0
      ],
      harm: [
        65, 0, 69, 0, 70, 0, 69, 0, 70, 0, 67, 0, 67, 0, 60, 0,
        65, 0, 69, 0, 72, 0, 70, 0, 67, 0, 67, 0, 65, 0, 69, 0,
        70, 0, 74, 0, 69, 0, 72, 0, 67, 0, 70, 0, 72, 0, 70, 0,
        72, 0, 70, 0, 69, 0, 67, 0, 67, 0, 64, 0, 65, 0, 69, 0
      ],
      bass: [
        41, 48, 45, 48, 46, 53, 45, 48, 43, 50, 48, 52, 48, 43, 48, 45,
        41, 48, 45, 48, 46, 50, 53, 50, 48, 52, 48, 43, 41, 45, 48, 43,
        46, 53, 46, 50, 45, 52, 45, 48, 43, 50, 46, 50, 48, 55, 52, 48,
        41, 45, 46, 50, 45, 48, 43, 46, 48, 52, 48, 43, 41, 48, 41, 0
      ],
      drums: 'K.H.S.H.K.H.S.K.K.H.S.H.K.S.K.S.'
    },
    sandy_paws: {
      bpm: 146,
      leadWave: 'triangle', harmWave: 'sine', bassWave: 'triangle',
      lead: [
        79, 0, 83, 86, 0, 83, 81, 79, 76, 0, 79, 83, 0, 81, 79, 74,
        79, 0, 83, 86, 88, 0, 86, 83, 81, 0, 79, 76, 74, 0, 79, 0,
        84, 0, 88, 84, 0, 83, 81, 79, 81, 0, 84, 81, 0, 79, 76, 74,
        79, 81, 83, 86, 0, 88, 86, 83, 81, 79, 76, 74, 79, 0, 0, 0
      ],
      harm: [
        71, 74, 0, 71, 74, 0, 71, 0, 67, 71, 0, 67, 71, 0, 69, 0,
        71, 74, 0, 71, 76, 0, 74, 0, 72, 76, 0, 72, 69, 74, 71, 0,
        72, 76, 0, 72, 71, 74, 0, 71, 69, 72, 0, 69, 67, 71, 0, 69,
        71, 0, 74, 0, 76, 0, 74, 0, 72, 0, 69, 0, 71, 0, 74, 0
      ],
      bass: [
        43, 0, 50, 47, 0, 50, 43, 0, 48, 0, 55, 52, 0, 55, 50, 0,
        43, 0, 50, 47, 48, 0, 55, 50, 45, 0, 52, 48, 50, 0, 43, 50,
        48, 0, 55, 52, 43, 0, 50, 47, 45, 0, 52, 48, 50, 0, 57, 50,
        43, 0, 47, 50, 48, 0, 52, 55, 50, 0, 57, 50, 43, 0, 50, 0
      ],
      drums: 'K.B.B.S.K.B.K.B.K.B.B.S.K.B.S.B.'
    },
    backyard_mud: {
      bpm: 160,
      leadWave: 'sawtooth', harmWave: 'triangle', bassWave: 'triangle',
      lead: [
        74, 78, 81, 78, 83, 81, 78, 74, 76, 78, 79, 81, 78, 0, 74, 0,
        74, 78, 81, 83, 86, 83, 81, 78, 79, 78, 76, 73, 74, 0, 0, 0,
        79, 83, 86, 83, 81, 78, 74, 78, 76, 79, 83, 79, 81, 0, 76, 0,
        86, 85, 83, 81, 79, 78, 76, 74, 78, 81, 85, 81, 86, 0, 0, 0
      ],
      harm: [
        62, 66, 69, 66, 67, 69, 66, 62, 64, 67, 69, 67, 66, 69, 62, 66,
        62, 66, 69, 71, 74, 71, 69, 66, 67, 66, 64, 61, 62, 66, 69, 0,
        67, 71, 74, 71, 69, 66, 62, 66, 64, 67, 71, 67, 69, 73, 64, 69,
        74, 73, 71, 69, 67, 66, 64, 62, 66, 69, 73, 69, 74, 69, 66, 0
      ],
      bass: [
        50, 0, 45, 0, 50, 0, 45, 0, 43, 0, 45, 0, 50, 0, 45, 0,
        50, 0, 45, 0, 43, 0, 47, 0, 45, 0, 40, 0, 50, 45, 50, 0,
        43, 0, 50, 0, 50, 0, 45, 0, 43, 0, 47, 0, 45, 0, 52, 0,
        50, 0, 47, 0, 43, 0, 50, 0, 45, 0, 40, 0, 50, 45, 50, 0
      ],
      drums: 'K.H.S.H.K.K.S.H.K.H.S.H.K.S.K.S.'
    },
    husky_peaks: {
      bpm: 152,
      leadWave: 'square', harmWave: 'sine', bassWave: 'triangle',
      lead: [
        81, 0, 84, 88, 86, 0, 84, 81, 79, 0, 83, 86, 84, 0, 79, 0,
        77, 0, 81, 84, 83, 0, 79, 76, 79, 81, 83, 84, 88, 0, 0, 0,
        88, 0, 91, 88, 86, 0, 84, 81, 84, 0, 86, 84, 83, 0, 79, 0,
        81, 83, 84, 88, 86, 84, 83, 81, 79, 83, 86, 83, 81, 0, 0, 0
      ],
      harm: [
        69, 72, 76, 81, 74, 77, 81, 77, 67, 71, 74, 79, 72, 76, 79, 76,
        65, 69, 72, 77, 67, 71, 74, 79, 64, 67, 71, 76, 76, 79, 83, 79,
        72, 76, 79, 84, 74, 77, 81, 77, 69, 72, 76, 81, 67, 71, 74, 79,
        65, 69, 72, 77, 74, 77, 81, 77, 64, 68, 71, 76, 69, 72, 76, 0
      ],
      bass: [
        45, 52, 45, 52, 50, 57, 50, 57, 43, 50, 43, 50, 48, 55, 48, 55,
        41, 48, 41, 48, 43, 50, 43, 50, 40, 47, 40, 47, 40, 47, 52, 47,
        48, 55, 48, 55, 50, 57, 50, 57, 45, 52, 45, 52, 43, 50, 43, 50,
        41, 48, 41, 48, 50, 57, 50, 57, 40, 47, 44, 47, 45, 52, 45, 0
      ],
      drums: 'K.B.S.B.K.B.S.B.K.B.S.B.K.K.S.B.'
    },
    midnight_alley: {
      bpm: 144,
      leadWave: 'sawtooth', harmWave: 'triangle', bassWave: 'sawtooth',
      lead: [
        76, 0, 79, 81, 82, 81, 79, 76, 74, 0, 76, 79, 0, 76, 74, 71,
        76, 0, 79, 83, 85, 0, 83, 79, 81, 79, 76, 74, 76, 0, 0, 0,
        83, 0, 86, 83, 81, 79, 76, 79, 81, 0, 83, 81, 79, 76, 74, 71,
        76, 78, 79, 81, 83, 0, 86, 83, 81, 79, 76, 74, 76, 0, 0, 0
      ],
      harm: [
        64, 0, 67, 0, 71, 0, 67, 0, 62, 0, 66, 0, 69, 0, 66, 0,
        64, 0, 67, 0, 73, 0, 71, 0, 69, 0, 67, 0, 64, 0, 67, 0,
        67, 0, 71, 0, 69, 0, 64, 0, 69, 0, 73, 0, 71, 0, 66, 0,
        64, 0, 67, 0, 71, 0, 74, 0, 69, 0, 66, 0, 64, 0, 67, 0
      ],
      bass: [
        40, 0, 40, 47, 43, 0, 45, 47, 38, 0, 38, 45, 43, 0, 42, 38,
        40, 0, 43, 47, 45, 0, 47, 45, 43, 0, 42, 38, 40, 0, 47, 43,
        43, 0, 47, 50, 45, 0, 43, 40, 45, 0, 49, 45, 47, 0, 42, 38,
        40, 0, 43, 45, 47, 0, 50, 47, 45, 0, 42, 38, 40, 0, 47, 0
      ],
      drums: 'K..HS.H.K.H.S..HK..HS.H.K.K.S.H.'
    },
    toybox_speedway: {
      bpm: 168,
      leadWave: 'square', harmWave: 'sine', bassWave: 'triangle',
      lead: [
        82, 86, 89, 86, 82, 86, 94, 0, 91, 89, 86, 82, 84, 86, 89, 0,
        87, 86, 84, 82, 81, 84, 89, 0, 86, 84, 82, 81, 82, 0, 89, 0,
        94, 0, 91, 89, 86, 89, 91, 0, 89, 86, 84, 82, 84, 0, 89, 0,
        87, 89, 91, 94, 93, 91, 89, 86, 84, 86, 89, 84, 82, 0, 0, 0
      ],
      harm: [
        70, 74, 77, 74, 70, 74, 77, 74, 75, 79, 82, 79, 77, 74, 70, 74,
        75, 79, 82, 79, 72, 77, 81, 77, 70, 74, 77, 72, 70, 74, 77, 0,
        74, 77, 82, 77, 75, 79, 82, 79, 70, 74, 77, 74, 72, 77, 81, 77,
        75, 79, 82, 79, 72, 77, 81, 77, 77, 81, 84, 81, 70, 74, 77, 0
      ],
      bass: [
        46, 53, 46, 53, 46, 50, 53, 50, 51, 58, 51, 58, 46, 53, 46, 53,
        51, 58, 51, 55, 53, 60, 53, 57, 46, 53, 53, 48, 46, 50, 53, 0,
        46, 53, 50, 53, 51, 58, 55, 58, 46, 53, 50, 53, 53, 60, 57, 60,
        51, 58, 51, 58, 53, 60, 53, 60, 53, 57, 60, 53, 46, 53, 46, 0
      ],
      drums: 'K.H.S.H.K.H.S.S.K.H.S.H.K.S.S.S.'
    },
    rainbow_collar: {
      bpm: 166,
      leadWave: 'square', harmWave: 'sawtooth', bassWave: 'sawtooth',
      lead: [
        85, 0, 88, 92, 95, 0, 92, 88, 90, 0, 92, 90, 88, 0, 83, 0,
        81, 0, 85, 88, 90, 0, 88, 85, 83, 85, 88, 90, 92, 0, 95, 0,
        97, 0, 95, 92, 90, 0, 88, 85, 90, 0, 92, 95, 92, 0, 88, 0,
        93, 0, 92, 90, 88, 85, 83, 85, 88, 90, 92, 95, 97, 0, 0, 0
      ],
      harm: [
        73, 76, 80, 85, 76, 80, 83, 88, 71, 75, 78, 83, 76, 80, 83, 80,
        69, 73, 76, 81, 71, 75, 78, 83, 68, 71, 75, 80, 75, 78, 83, 80,
        73, 76, 80, 85, 69, 73, 76, 81, 71, 75, 78, 83, 76, 80, 83, 88,
        69, 73, 76, 81, 71, 75, 78, 83, 75, 78, 80, 83, 73, 76, 80, 85
      ],
      bass: [
        49, 61, 49, 61, 52, 64, 52, 64, 47, 59, 47, 59, 52, 64, 52, 59,
        45, 57, 45, 57, 47, 59, 47, 59, 44, 56, 44, 56, 47, 59, 47, 56,
        49, 61, 49, 61, 45, 57, 45, 57, 47, 59, 47, 59, 52, 64, 52, 64,
        45, 57, 45, 57, 47, 59, 47, 59, 44, 56, 47, 59, 49, 61, 49, 0
      ],
      drums: 'K.H.S.H.K.K.S.H.K.H.S.H.K.K.S.S.'
    },
    redwood_trail: {
      // Pacific Northwest Towering Forest — soaring folk-adventure in D major!
      bpm: 138,
      leadWave: 'triangle', harmWave: 'square', bassWave: 'triangle',
      lead: [
        74, 0, 78, 81, 86, 0, 81, 78, 79, 0, 81, 79, 78, 0, 74, 0,
        71, 0, 74, 78, 79, 0, 78, 74, 76, 78, 79, 81, 81, 0, 0, 0,
        86, 0, 85, 81, 79, 0, 78, 74, 79, 0, 81, 83, 81, 0, 78, 0,
        76, 0, 78, 79, 81, 0, 78, 76, 74, 0, 78, 81, 86, 0, 0, 0
      ],
      harm: [
        62, 66, 69, 74, 62, 66, 69, 74, 67, 71, 74, 71, 62, 66, 69, 66,
        59, 62, 66, 71, 67, 71, 74, 71, 64, 67, 69, 73, 69, 73, 76, 0,
        62, 66, 69, 74, 67, 71, 74, 71, 67, 71, 74, 79, 62, 66, 69, 74,
        64, 67, 71, 76, 69, 73, 76, 73, 62, 66, 69, 74, 62, 66, 69, 0
      ],
      bass: [
        50, 57, 50, 57, 50, 54, 57, 54, 43, 50, 43, 50, 50, 57, 50, 57,
        47, 54, 47, 54, 43, 50, 43, 50, 45, 52, 45, 52, 45, 49, 52, 0,
        50, 57, 50, 57, 43, 50, 43, 50, 43, 50, 47, 50, 50, 57, 50, 54,
        45, 52, 45, 52, 45, 49, 52, 49, 50, 57, 50, 54, 50, 57, 50, 0
      ],
      drums: 'K.B.S.B.K.B.S.B.K.B.S.B.K.S.B.S.'
    },
    lone_star_ranch: {
      // Texas Ranch Hoedown — bouncy country-western gallop in G major!
      bpm: 150,
      leadWave: 'square', harmWave: 'triangle', bassWave: 'triangle',
      lead: [
        79, 81, 83, 86, 83, 81, 79, 74, 79, 81, 83, 86, 88, 0, 86, 0,
        84, 83, 81, 79, 76, 79, 81, 83, 81, 79, 78, 76, 74, 0, 0, 0,
        86, 0, 88, 86, 83, 0, 79, 83, 84, 0, 86, 84, 81, 0, 76, 81,
        79, 83, 86, 88, 91, 0, 86, 83, 81, 83, 81, 78, 79, 0, 0, 0
      ],
      harm: [
        67, 71, 74, 71, 67, 71, 74, 71, 67, 71, 74, 71, 64, 67, 71, 67,
        60, 64, 67, 64, 60, 64, 67, 64, 62, 66, 69, 66, 62, 66, 69, 0,
        67, 71, 74, 71, 67, 71, 74, 71, 60, 64, 67, 64, 60, 64, 67, 64,
        67, 71, 74, 71, 67, 71, 74, 71, 62, 66, 69, 66, 67, 71, 74, 0
      ],
      bass: [
        43, 55, 50, 55, 43, 55, 50, 55, 43, 55, 50, 55, 40, 52, 47, 52,
        48, 60, 55, 60, 48, 60, 55, 60, 50, 62, 57, 62, 50, 54, 57, 0,
        43, 55, 50, 55, 43, 55, 50, 55, 48, 60, 55, 60, 48, 60, 55, 60,
        43, 55, 50, 55, 43, 50, 47, 50, 50, 57, 54, 50, 43, 50, 43, 0
      ],
      drums: 'K.H.S.H.K.K.S.H.K.H.S.H.K.S.H.S.'
    },
    metro_barkway: {
      // Big City Downtown — upbeat jazzy funk-brass cruise in F major!
      bpm: 146,
      leadWave: 'sawtooth', harmWave: 'square', bassWave: 'sawtooth',
      lead: [
        77, 0, 81, 84, 86, 0, 84, 81, 82, 0, 84, 82, 81, 79, 77, 0,
        74, 0, 77, 81, 82, 0, 81, 79, 79, 81, 84, 86, 84, 0, 0, 0,
        89, 0, 86, 84, 82, 0, 81, 79, 81, 0, 84, 86, 84, 0, 81, 0,
        82, 0, 84, 86, 88, 0, 86, 84, 81, 84, 86, 89, 89, 0, 0, 0
      ],
      harm: [
        65, 69, 72, 76, 65, 69, 72, 76, 70, 74, 77, 74, 65, 69, 72, 69,
        62, 65, 69, 72, 70, 74, 77, 74, 67, 70, 72, 76, 72, 76, 79, 0,
        65, 69, 72, 77, 70, 74, 77, 74, 69, 72, 76, 72, 65, 69, 72, 69,
        70, 74, 77, 74, 72, 76, 79, 76, 65, 69, 72, 77, 65, 69, 72, 0
      ],
      bass: [
        41, 53, 48, 53, 41, 45, 48, 53, 46, 58, 53, 58, 41, 53, 48, 53,
        50, 57, 50, 57, 46, 53, 46, 53, 48, 55, 48, 55, 48, 52, 55, 0,
        41, 53, 48, 53, 46, 58, 53, 58, 45, 52, 45, 52, 41, 48, 45, 48,
        46, 53, 46, 53, 48, 55, 52, 55, 41, 48, 45, 48, 41, 53, 41, 0
      ],
      drums: 'K.H.S.B.K.H.S.H.K.B.S.H.K.K.S.S.'
    },
    lava_caldera: {
      // Volcanic Magma Circuit — intense rock-boss anthem in E minor!
      bpm: 162,
      leadWave: 'sawtooth', harmWave: 'square', bassWave: 'sawtooth',
      lead: [
        76, 0, 76, 79, 83, 0, 82, 79, 76, 0, 79, 76, 74, 0, 71, 0,
        72, 0, 76, 79, 81, 0, 79, 76, 78, 0, 79, 81, 83, 0, 0, 0,
        88, 0, 86, 83, 81, 0, 79, 76, 83, 0, 82, 79, 76, 0, 74, 0,
        72, 74, 76, 79, 81, 83, 86, 83, 82, 0, 83, 86, 88, 0, 0, 0
      ],
      harm: [
        64, 67, 71, 67, 64, 67, 71, 67, 64, 67, 71, 67, 62, 66, 69, 66,
        60, 64, 67, 64, 60, 64, 67, 64, 63, 66, 71, 66, 63, 66, 71, 0,
        64, 67, 71, 76, 60, 64, 67, 72, 62, 66, 69, 74, 64, 67, 71, 67,
        60, 64, 67, 72, 62, 66, 69, 74, 63, 66, 71, 75, 64, 67, 71, 0
      ],
      bass: [
        40, 40, 52, 40, 40, 40, 52, 47, 40, 40, 52, 40, 38, 38, 50, 45,
        36, 36, 48, 36, 36, 36, 48, 43, 39, 39, 51, 39, 39, 42, 47, 0,
        40, 40, 52, 40, 36, 36, 48, 36, 38, 38, 50, 38, 40, 40, 52, 47,
        36, 36, 48, 36, 38, 38, 50, 38, 39, 39, 51, 47, 40, 52, 40, 0
      ],
      drums: 'K.K.S.H.K.K.S.K.K.K.S.H.K.S.S.S.'
    },
    victory: {
      bpm: 142,
      leadWave: 'square', harmWave: 'triangle', bassWave: 'triangle',
      lead: [
        72, 76, 79, 84, 0, 84, 83, 84, 86, 0, 83, 79, 84, 0, 0, 0,
        77, 81, 84, 88, 0, 86, 84, 81, 79, 83, 86, 88, 84, 0, 0, 0
      ],
      harm: [
        64, 67, 72, 76, 0, 76, 74, 76, 79, 0, 74, 71, 76, 0, 72, 0,
        69, 72, 77, 81, 0, 77, 76, 72, 71, 74, 79, 79, 76, 0, 72, 0
      ],
      bass: [
        48, 55, 52, 55, 48, 55, 50, 55, 55, 59, 55, 50, 48, 52, 55, 0,
        53, 57, 60, 57, 50, 57, 53, 57, 55, 59, 62, 59, 48, 55, 48, 0
      ],
      drums: 'K.B.S.B.K.K.S.B.K.B.S.B.K.S.K.S.'
    },
    catnip: {
      bpm: 192,
      leadWave: 'square', harmWave: 'square', bassWave: 'triangle',
      lead: [
        84, 84, 0, 84, 0, 81, 84, 0, 84, 0, 84, 88, 86, 84, 81, 0,
        83, 83, 0, 83, 0, 79, 83, 0, 83, 0, 83, 86, 84, 83, 79, 0
      ],
      harm: [
        76, 76, 0, 76, 0, 72, 76, 0, 76, 0, 76, 79, 77, 76, 72, 0,
        74, 74, 0, 74, 0, 71, 74, 0, 74, 0, 74, 77, 76, 74, 71, 0
      ],
      bass: [
        48, 60, 48, 60, 53, 65, 53, 65, 48, 60, 52, 64, 53, 65, 55, 67,
        47, 59, 47, 59, 50, 62, 50, 62, 47, 59, 50, 62, 55, 67, 50, 62
      ],
      drums: 'K.H.S.H.K.K.S.H.K.H.S.H.K.S.K.S.'
    }
  };

  var THEME_INSTRUMENTS = {
    title:           { lead: 'synth_brass',  harm: 'epiano',      bass: 'slap_bass' },
    bark_park:       { lead: 'synth_brass',  harm: 'epiano',      bass: 'slap_bass' },
    kitchen_tile:    { lead: 'marimba',      harm: 'epiano',      bass: 'warm_bass' },
    sandy_paws:      { lead: 'steel_drum',   harm: 'marimba',     bass: 'warm_bass' },
    backyard_mud:    { lead: 'banjo',        harm: 'acoustic',    bass: 'warm_bass' },
    husky_peaks:     { lead: 'crystal_bell', harm: 'warm_pad',    bass: 'sub_bass' },
    midnight_alley:  { lead: 'rock_guitar',  harm: 'synth_brass', bass: 'slap_bass' },
    toybox_speedway: { lead: 'epiano',       harm: 'marimba',     bass: 'slap_bass' },
    rainbow_collar:  { lead: 'crystal_bell', harm: 'epiano',      bass: 'slap_bass' },
    redwood_trail:   { lead: 'flute',        harm: 'acoustic',    bass: 'warm_bass' },
    lone_star_ranch: { lead: 'banjo',        harm: 'acoustic',    bass: 'warm_bass' },
    metro_barkway:   { lead: 'synth_brass',  harm: 'epiano',      bass: 'slap_bass' },
    lava_caldera:    { lead: 'rock_guitar',  harm: 'synth_brass', bass: 'sub_bass' },
    victory:         { lead: 'synth_brass',  harm: 'crystal_bell', bass: 'slap_bass' },
    catnip:          { lead: 'crystal_bell', harm: 'synth_brass', bass: 'slap_bass' }
  };

  function makeDriveCurve(amount) {
    var k = amount || 22;
    var n = 256;
    var curve = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  function AudioEngine() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.musicGain = null;
    this.musicFxIn = null;
    this.sfxGain = null;
    this.noiseBuf = null;
    this.driveCurve = null;

    // 4-Voice Spatial Kart Engine Pool (P1, P2 in split-screen, + 2 closest distance-attenuated rivals!)
    this.engineVoices = [];

    this.driftGain = null;
    this.driftFilter = null;
    this.musicVol = 0.65;
    this.sfxVol = 0.80;
    this.muted = false;
    this.soundMode = 'hifi'; // 'hifi' | 'retro'

    this.currentTheme = null;
    this.finalLap = false;
    this.baseTheme = null;
    this.baseFinalLap = false;
    this.stepIdx = 0;
    this.timerId = null;
    this.unlocked = false;
  }

  AudioEngine.prototype.isRetro = function () {
    return this.soundMode === 'retro';
  };

  AudioEngine.prototype.unlock = function () {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.14;

      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.compressor);
      this.sfxGain.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Warm Hi-Fi Music Echo / Space Bus
      this.musicFxIn = this.ctx.createGain();
      this.musicFxIn.gain.value = 0.24;
      var fxDelay = this.ctx.createDelay(0.5);
      fxDelay.delayTime.value = 0.185;
      var fxTone = this.ctx.createBiquadFilter();
      fxTone.type = 'lowpass';
      fxTone.frequency.value = 2300;
      var fxFb = this.ctx.createGain();
      fxFb.gain.value = 0.26;
      this.musicFxIn.connect(fxDelay);
      fxDelay.connect(fxTone);
      fxTone.connect(fxFb);
      fxFb.connect(fxDelay);
      fxTone.connect(this.musicGain);

      // Shared 1-second white noise buffer & overdrive curve (zero per-note allocations!)
      var nLen = this.ctx.sampleRate * 1;
      var nBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      var nd = nBuf.getChannelData(0);
      for (var i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nBuf;
      this.driveCurve = makeDriveCurve(24);

      // 4-Voice Spatial Kart Engine Pool (supports P1, P2 split-screen & distance-attenuated nearby rivals!)
      this.engineVoices = [];
      for (var vi = 0; vi < 4; vi++) {
        this.engineVoices.push(this.createEngineVoice());
      }

      // Continuous subtle tire-screech filtered noise loop for powerslides!
      var nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuf;
      nSrc.loop = true;
      this.driftFilter = this.ctx.createBiquadFilter();
      this.driftFilter.type = 'bandpass';
      this.driftFilter.frequency.value = 1850;
      this.driftFilter.Q.value = 4.5;
      this.driftGain = this.ctx.createGain();
      this.driftGain.gain.value = 0;
      nSrc.connect(this.driftFilter);
      this.driftFilter.connect(this.driftGain);
      this.driftGain.connect(this.sfxGain);
      nSrc.start();

      this.unlocked = true;
      this.applyVolumes();
    } catch (e) {}
  };

  AudioEngine.prototype.applyVolumes = function () {
    if (!this.ctx) return;
    var now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.02);
    var mScale = this.isRetro() ? 0.28 : 0.34;
    this.musicGain.gain.setTargetAtTime(this.musicVol * mScale, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.48, now, 0.03);
  };

  AudioEngine.prototype.setSettings = function (s) {
    if (typeof s.musicVol === 'number') this.musicVol = s.musicVol;
    if (typeof s.sfxVol === 'number') this.sfxVol = s.sfxVol;
    if (typeof s.muted === 'boolean') this.muted = s.muted;
    if (s.soundMode === 'retro' || s.soundMode === 'hifi') {
      this.soundMode = s.soundMode;
    }
    this.applyVolumes();
  };

  AudioEngine.prototype.createEngineVoice = function () {
    var ctx = this.ctx;
    var outNode = ctx.createGain();
    outNode.gain.value = 1;
    var panner = null;
    if (ctx.createStereoPanner) {
      panner = ctx.createStereoPanner();
      panner.pan.value = 0;
      outNode.connect(panner);
      panner.connect(this.sfxGain);
    } else {
      outNode.connect(this.sfxGain);
    }

    // Retro channel
    var retroOsc = ctx.createOscillator();
    var retroFilter = ctx.createBiquadFilter();
    retroFilter.type = 'lowpass';
    retroFilter.frequency.value = 340;
    var retroGain = ctx.createGain();
    retroGain.gain.value = 0;
    retroOsc.type = 'sawtooth';
    retroOsc.frequency.value = 72;
    retroOsc.connect(retroFilter);
    retroFilter.connect(retroGain);
    retroGain.connect(outNode);
    retroOsc.start();

    // Hi-Fi Electric Purr/Growl channel
    var growlOsc = ctx.createOscillator();
    growlOsc.type = 'sawtooth';
    growlOsc.frequency.value = 58;
    var growlSub = ctx.createOscillator();
    growlSub.type = 'triangle';
    growlSub.frequency.value = 29;
    var subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    var modGain = ctx.createGain();
    modGain.gain.value = 0.72;
    var lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 21;
    var lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.28;
    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);

    var formant = ctx.createBiquadFilter();
    formant.type = 'peaking';
    formant.frequency.value = 340;
    formant.Q.value = 3.2;
    formant.gain.value = 8;

    var lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 460;
    lowpass.Q.value = 1.6;

    var growlGain = ctx.createGain();
    growlGain.gain.value = 0;

    growlOsc.connect(modGain);
    growlSub.connect(subGain);
    subGain.connect(modGain);
    modGain.connect(formant);
    formant.connect(lowpass);
    lowpass.connect(growlGain);
    growlGain.connect(outNode);
    growlOsc.start();
    growlSub.start();
    lfo.start();

    // Electric inverter harmonic whine
    var whineOsc = ctx.createOscillator();
    whineOsc.type = 'sine';
    whineOsc.frequency.value = 220;
    var whineHarm = ctx.createOscillator();
    whineHarm.type = 'triangle';
    whineHarm.frequency.value = 330;
    var harmGain = ctx.createGain();
    harmGain.gain.value = 0.20;
    var whineGain = ctx.createGain();
    whineGain.gain.value = 0;
    whineOsc.connect(whineGain);
    whineHarm.connect(harmGain);
    harmGain.connect(whineGain);
    whineGain.connect(outNode);
    whineOsc.start();
    whineHarm.start();

    return {
      panner: panner,
      retroOsc: retroOsc,
      retroGain: retroGain,
      growlOsc: growlOsc,
      growlSub: growlSub,
      lfo: lfo,
      lfoDepth: lfoDepth,
      formant: formant,
      lowpass: lowpass,
      growlGain: growlGain,
      whineOsc: whineOsc,
      whineHarm: whineHarm,
      whineGain: whineGain
    };
  };

  AudioEngine.prototype.updateOneEngineVoice = function (v, cfg, now) {
    if (!cfg || !cfg.active || this.muted || (cfg.gainScale !== undefined && cfg.gainScale <= 0.005)) {
      v.retroGain.gain.setTargetAtTime(0, now, 0.05);
      v.growlGain.gain.setTargetAtTime(0, now, 0.05);
      v.whineGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    var spd = Math.max(0, Math.min(1.4, cfg.speedFrac || 0));
    var scale = Math.max(0, Math.min(1.2, cfg.gainScale !== undefined ? cfg.gainScale : 1.0));
    var boosting = !!cfg.boosting;
    var drifting = !!cfg.drifting;
    var driftCharge = cfg.driftCharge || 0;
    var giant = !!cfg.giant;
    var charDef = cfg.charDef || null;

    if (v.panner && typeof cfg.pan === 'number') {
      v.panner.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, cfg.pan)), now, 0.05);
    } else if (v.panner) {
      v.panner.pan.setTargetAtTime(0, now, 0.05);
    }

    var isCat = !!(charDef && charDef.species === 'cat');
    var wClass = (charDef && charDef.weightClass) || 'Balanced';
    var pitchScale = wClass === 'Heavy' ? 0.74 : (wClass === 'Light' ? 1.28 : 1.0);
    if (giant) pitchScale *= 0.56; // Noticeably deeper monster-kart rumble while Giant from Milk!

    if (this.isRetro()) {
      v.growlGain.gain.setTargetAtTime(0, now, 0.04);
      v.whineGain.gain.setTargetAtTime(0, now, 0.04);
      var pitch = (62 + spd * 96 + (boosting ? 36 : 0) + (drifting ? 14 : 0)) * (giant ? 0.56 : 1.0);
      v.retroOsc.frequency.setTargetAtTime(pitch, now, 0.04);
      v.retroGain.gain.setTargetAtTime((0.08 + spd * 0.06) * scale * (giant ? 1.25 : 1.0), now, 0.05);
    } else {
      v.retroGain.gain.setTargetAtTime(0, now, 0.04);
      var boostPush = boosting ? 0.34 : 0;
      var driftPush = drifting ? 0.12 : 0;
      var perf = Math.min(1.5, spd + boostPush + driftPush);
      var giantGrowlBoost = giant ? 1.30 : 1.0;
      var giantLfoMult = giant ? 0.70 : 1.0;

      var wantWave = isCat ? 'triangle' : 'sawtooth';
      if (v.growlOsc.type !== wantWave) v.growlOsc.type = wantWave;

      if (isCat) {
        var purrHz = (46 + perf * 64) * pitchScale;
        v.growlOsc.frequency.setTargetAtTime(purrHz, now, 0.045);
        v.growlSub.frequency.setTargetAtTime(purrHz * 0.5, now, 0.045);
        v.lfo.frequency.setTargetAtTime((24 + perf * 14) * giantLfoMult, now, 0.05);
        v.lfoDepth.gain.setTargetAtTime(giant ? 0.42 : 0.34, now, 0.05);
        v.formant.Q.setTargetAtTime(2.0, now, 0.05);
        v.formant.frequency.setTargetAtTime((240 + perf * 320) * pitchScale, now, 0.05);
        v.lowpass.frequency.setTargetAtTime((300 + perf * 520) * pitchScale + (boosting ? 220 : 0), now, 0.05);
        v.growlGain.gain.setTargetAtTime((0.085 + Math.min(0.10, perf * 0.075)) * scale * giantGrowlBoost, now, 0.05);
      } else {
        var growlHz = (50 + perf * 78) * pitchScale;
        v.growlOsc.frequency.setTargetAtTime(growlHz, now, 0.045);
        v.growlSub.frequency.setTargetAtTime(growlHz * 0.5, now, 0.045);
        v.lfo.frequency.setTargetAtTime((18 + perf * 24) * (wClass === 'Heavy' ? 0.85 : (wClass === 'Light' ? 1.15 : 1.0)) * giantLfoMult, now, 0.05);
        v.lfoDepth.gain.setTargetAtTime((0.24 + Math.min(0.14, perf * 0.10)) * (giant ? 1.25 : 1.0), now, 0.05);
        v.formant.Q.setTargetAtTime(3.2, now, 0.05);
        v.formant.frequency.setTargetAtTime((280 + perf * 420) * pitchScale, now, 0.05);
        v.lowpass.frequency.setTargetAtTime((360 + perf * 680) * pitchScale + (boosting ? 260 : 0), now, 0.05);
        v.growlGain.gain.setTargetAtTime(((wClass === 'Heavy' ? 0.078 : 0.065) + Math.min(0.095, perf * 0.072)) * scale * giantGrowlBoost, now, 0.05);
      }

      var whineHz = (185 + perf * 490) * pitchScale + Math.min(2.2, driftCharge) * 48;
      v.whineOsc.frequency.setTargetAtTime(whineHz, now, 0.04);
      v.whineHarm.frequency.setTargetAtTime(whineHz * 1.5, now, 0.04);
      v.whineGain.gain.setTargetAtTime((0.012 + Math.min(0.068, perf * 0.048) + (boosting ? 0.025 : 0)) * scale * (giant ? 0.50 : 1.0), now, 0.05);
    }
  };

  // Multi-kart spatial engine updater (P1, P2 split-screen, and distance-attenuated nearby rival karts!)
  AudioEngine.prototype.setEngineVoices = function (voiceList) {
    if (!this.ctx || !this.engineVoices || this.engineVoices.length === 0) return;
    var now = this.ctx.currentTime;
    var list = voiceList || [];
    var bestDriftGain = 0;
    var bestDriftCharge = 0;

    for (var i = 0; i < this.engineVoices.length; i++) {
      var cfg = list[i] || null;
      this.updateOneEngineVoice(this.engineVoices[i], cfg, now);
      if (cfg && cfg.active && cfg.drifting && (cfg.speedFrac || 0) > 0.35) {
        var dScale = cfg.gainScale !== undefined ? cfg.gainScale : 1.0;
        if (dScale > bestDriftGain) {
          bestDriftGain = dScale;
          bestDriftCharge = cfg.driftCharge || 0;
        }
      }
    }

    if (this.driftGain) {
      if (!this.muted && bestDriftGain > 0.04) {
        this.driftFilter.frequency.setTargetAtTime(1650 + Math.min(2.2, bestDriftCharge) * 420, now, 0.05);
        this.driftGain.gain.setTargetAtTime((this.isRetro() ? 0.075 : 0.095) * Math.min(1.0, bestDriftGain), now, 0.04);
      } else {
        this.driftGain.gain.setTargetAtTime(0, now, 0.04);
      }
    }
  };

  AudioEngine.prototype.setEngine = function (active, speedFrac, boosting, drifting, driftCharge, charDef) {
    if (!active) {
      this.setEngineVoices([]);
      return;
    }
    this.setEngineVoices([{
      active: true,
      speedFrac: speedFrac,
      boosting: boosting,
      drifting: drifting,
      driftCharge: driftCharge,
      charDef: charDef,
      gainScale: 1.0,
      pan: 0
    }]);
  };

  AudioEngine.prototype.playTone = function (freq, dur, type, vol, dest, freqEnd, when) {
    if (!this.ctx || this.muted) return;
    var now = (typeof when === 'number' && when > this.ctx.currentTime) ? when : this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    g.gain.setValueAtTime(vol || 0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  };

  AudioEngine.prototype.playNoise = function (dur, vol, filterFreq, dest, when) {
    if (!this.ctx || this.muted) return;
    var len = Math.floor(this.ctx.sampleRate * dur);
    var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = this.ctx.createBufferSource();
    src.buffer = buf;
    var filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq || 1200;
    var g = this.ctx.createGain();
    var now = (typeof when === 'number' && when > this.ctx.currentTime) ? when : this.ctx.currentTime;
    g.gain.setValueAtTime(vol || 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(now);
  };

  AudioEngine.prototype.playDrum = function (ch, when) {
    if (this.isRetro()) {
      if (ch === 'K') this.playTone(135, 0.075, 'sine', 0.34, this.musicGain, 42, when);
      else if (ch === 'S') {
        this.playNoise(0.07, 0.14, 1750, this.musicGain, when);
        this.playTone(190, 0.04, 'triangle', 0.12, this.musicGain, 95, when);
      } else if (ch === 'H') this.playNoise(0.03, 0.06, 5200, this.musicGain, when);
      else if (ch === 'B') this.playNoise(0.045, 0.07, 7400, this.musicGain, when);
      return;
    }
    // Hi-Fi Punchy Arcade Drum Kit
    if (!this.ctx || this.muted) return;
    var now = (typeof when === 'number' && when > this.ctx.currentTime) ? when : this.ctx.currentTime;
    if (ch === 'K') {
      // Deep 808-style punch kick + crisp beater click
      var kOsc = this.ctx.createOscillator();
      var kG = this.ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(165, now);
      kOsc.frequency.exponentialRampToValueAtTime(42, now + 0.085);
      kG.gain.setValueAtTime(0.46, now);
      kG.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      kOsc.connect(kG);
      kG.connect(this.musicGain);
      kOsc.start(now);
      kOsc.stop(now + 0.14);
      this.playTone(720, 0.014, 'triangle', 0.12, this.musicGain, 160, now);
    } else if (ch === 'S') {
      // Tuned acoustic-style snare shell + crisp wire snap
      this.playTone(220, 0.055, 'triangle', 0.19, this.musicGain, 118, now);
      this.playHiFiNoise(0.11, 0.18, 'bandpass', 2200, 1.2, this.musicGain, now);
      this.playHiFiNoise(0.07, 0.10, 'highpass', 4800, 0.8, this.musicGain, now);
    } else if (ch === 'H') {
      this.playHiFiNoise(0.035, 0.08, 'highpass', 7200, 1.0, this.musicGain, now);
    } else if (ch === 'B') {
      this.playHiFiNoise(0.075, 0.09, 'bandpass', 8400, 2.2, this.musicGain, now);
    }
  };

  AudioEngine.prototype.playHiFiNoise = function (dur, vol, filtType, freq, qVal, dest, when) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    var now = (typeof when === 'number' && when > this.ctx.currentTime) ? when : this.ctx.currentTime;
    var src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    var filt = this.ctx.createBiquadFilter();
    filt.type = filtType || 'bandpass';
    filt.frequency.value = freq || 1800;
    filt.Q.value = qVal || 1.2;
    var g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, vol || 0.14), now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(now, Math.random() * 0.5, dur + 0.02);
  };

  // Rich Multi-Oscillator / FM / Filtered Hi-Fi Studio Instruments!
  AudioEngine.prototype.playInstrument = function (preset, freq, dur, vol, sendFx, when) {
    if (!this.ctx || this.muted || !freq) return;
    var ctx = this.ctx;
    var now = (typeof when === 'number' && when > ctx.currentTime) ? when : ctx.currentTime;
    var d = Math.max(0.05, dur);
    var outGain = ctx.createGain();
    var dest = this.musicGain;
    outGain.connect(dest);
    if (sendFx && this.musicFxIn) outGain.connect(this.musicFxIn);

    if (preset === 'synth_brass') {
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 1.0038, now);
      var flt = ctx.createBiquadFilter();
      flt.type = 'lowpass'; flt.Q.value = 2.2;
      flt.frequency.setValueAtTime(Math.min(7200, freq * 5.2), now);
      flt.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 2.1), now + Math.min(0.14, d * 0.7));
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol, now + 0.012);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.04);
      o1.connect(flt); o2.connect(flt); flt.connect(outGain);
      o1.start(now); o2.start(now);
      o1.stop(now + d + 0.06); o2.stop(now + d + 0.06);
    } else if (preset === 'epiano' || preset === 'crystal_bell') {
      var isBell = preset === 'crystal_bell';
      var car = ctx.createOscillator(), mod = ctx.createOscillator();
      var modG = ctx.createGain();
      car.type = 'sine'; mod.type = 'sine';
      car.frequency.setValueAtTime(freq, now);
      mod.frequency.setValueAtTime(freq * (isBell ? 3.0 : 2.0), now);
      modG.gain.setValueAtTime(freq * (isBell ? 1.8 : 1.15), now);
      modG.gain.exponentialRampToValueAtTime(0.5, now + Math.min(0.22, d));
      mod.connect(modG); modG.connect(car.frequency);
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol, now + 0.006);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + (isBell ? 0.16 : 0.09));
      car.connect(outGain);
      car.start(now); mod.start(now);
      car.stop(now + d + 0.20); mod.stop(now + d + 0.20);
    } else if (preset === 'marimba' || preset === 'steel_drum') {
      var isSteel = preset === 'steel_drum';
      var m1 = ctx.createOscillator(), m2 = ctx.createOscillator();
      var m2G = ctx.createGain();
      m1.type = 'sine'; m2.type = isSteel ? 'triangle' : 'sine';
      if (isSteel) {
        m1.frequency.setValueAtTime(freq * 0.985, now);
        m1.frequency.exponentialRampToValueAtTime(freq, now + 0.022);
      } else {
        m1.frequency.setValueAtTime(freq, now);
      }
      m2.frequency.setValueAtTime(freq * (isSteel ? 2.0 : 4.0), now);
      m2G.gain.setValueAtTime(isSteel ? 0.42 : 0.26, now);
      m2G.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.09, d * 0.6));
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.004);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.06);
      m1.connect(outGain); m2.connect(m2G); m2G.connect(outGain);
      m1.start(now); m2.start(now);
      m1.stop(now + d + 0.08); m2.stop(now + d + 0.08);
    } else if (preset === 'banjo' || preset === 'acoustic') {
      var isBanjo = preset === 'banjo';
      var bOsc = ctx.createOscillator(), bTri = ctx.createOscillator();
      bOsc.type = 'sawtooth'; bTri.type = 'triangle';
      bOsc.frequency.setValueAtTime(freq, now);
      bTri.frequency.setValueAtTime(freq, now);
      var bFlt = ctx.createBiquadFilter();
      bFlt.type = 'lowpass'; bFlt.Q.value = isBanjo ? 4.0 : 1.8;
      bFlt.frequency.setValueAtTime(Math.min(7000, freq * (isBanjo ? 7.5 : 4.8)), now);
      bFlt.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), now + Math.min(0.11, d));
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol, now + 0.004);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.05);
      bOsc.connect(bFlt); bTri.connect(bFlt); bFlt.connect(outGain);
      bOsc.start(now); bTri.start(now);
      bOsc.stop(now + d + 0.07); bTri.stop(now + d + 0.07);
    } else if (preset === 'flute') {
      var fOsc = ctx.createOscillator(), fVib = ctx.createOscillator(), fVibG = ctx.createGain();
      fOsc.type = 'sine';
      fOsc.frequency.setValueAtTime(freq, now);
      fVib.frequency.value = 5.6;
      fVibG.gain.value = freq * 0.012;
      fVib.connect(fVibG); fVibG.connect(fOsc.frequency);
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol * 1.25, now + 0.025);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.06);
      fOsc.connect(outGain);
      fOsc.start(now); fVib.start(now);
      fOsc.stop(now + d + 0.08); fVib.stop(now + d + 0.08);
      this.playHiFiNoise(0.032, vol * 0.20, 'bandpass', Math.min(5000, freq * 2.2), 3.0, this.musicGain, now);
    } else if (preset === 'rock_guitar') {
      var g1 = ctx.createOscillator(), g2 = ctx.createOscillator();
      g1.type = 'sawtooth'; g2.type = 'sawtooth';
      g1.frequency.setValueAtTime(freq, now);
      g2.frequency.setValueAtTime(freq * 1.005, now);
      var shaper = ctx.createWaveShaper();
      shaper.curve = this.driveCurve;
      var cab = ctx.createBiquadFilter();
      cab.type = 'lowpass'; cab.frequency.value = 2500; cab.Q.value = 1.6;
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol * 0.78, now + 0.006);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.05);
      g1.connect(shaper); g2.connect(shaper); shaper.connect(cab); cab.connect(outGain);
      g1.start(now); g2.start(now);
      g1.stop(now + d + 0.07); g2.stop(now + d + 0.07);
    } else if (preset === 'warm_pad') {
      var p1 = ctx.createOscillator(), p2 = ctx.createOscillator();
      p1.type = 'triangle'; p2.type = 'sine';
      p1.frequency.setValueAtTime(freq, now);
      p2.frequency.setValueAtTime(freq * 2.002, now);
      var p2G = ctx.createGain(); p2G.gain.value = 0.22;
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol, now + 0.025);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.12);
      p1.connect(outGain); p2.connect(p2G); p2G.connect(outGain);
      p1.start(now); p2.start(now);
      p1.stop(now + d + 0.14); p2.stop(now + d + 0.14);
    } else {
      // Punchy Studio Bass: slap_bass / warm_bass / sub_bass
      var sub = ctx.createOscillator(), top = ctx.createOscillator();
      sub.type = 'sine';
      top.type = preset === 'slap_bass' ? 'sawtooth' : 'triangle';
      sub.frequency.setValueAtTime(freq, now);
      top.frequency.setValueAtTime(freq * (preset === 'slap_bass' ? 2.0 : 1.0), now);
      var bFilt = ctx.createBiquadFilter();
      bFilt.type = 'lowpass';
      bFilt.frequency.setValueAtTime(preset === 'slap_bass' ? 1450 : 620, now);
      bFilt.frequency.exponentialRampToValueAtTime(210, now + 0.085);
      var topG = ctx.createGain();
      topG.gain.setValueAtTime(preset === 'sub_bass' ? 0.15 : 0.42, now);
      topG.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.11, d));
      outGain.gain.setValueAtTime(0.001, now);
      outGain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.005);
      outGain.gain.exponentialRampToValueAtTime(0.001, now + d + 0.04);
      sub.connect(outGain);
      top.connect(bFilt); bFilt.connect(topG); topG.connect(outGain);
      sub.start(now); top.start(now);
      sub.stop(now + d + 0.06); top.stop(now + d + 0.06);
    }
  };

  AudioEngine.prototype.startMusic = function (themeName, finalLap) {
    var wantFinal = !!finalLap;
    if (themeName !== 'catnip') {
      this.baseTheme = themeName;
      this.baseFinalLap = wantFinal;
      // If Catnip Star music is actively playing during a race and final-lap triggers,
      // remember the new base theme/tempo and resume it smoothly when Star expires!
      if (this.currentTheme === 'catnip' && themeName !== 'title' && themeName !== 'victory') {
        return;
      }
    }
    if (this.currentTheme === themeName && this.finalLap === wantFinal && this.timerId) return;
    this.stopMusic();
    this.currentTheme = themeName;
    this.finalLap = wantFinal;
    this.stepIdx = 0;
    var theme = THEMES[themeName] || THEMES.bark_park;
    var inst = THEME_INSTRUMENTS[themeName] || THEME_INSTRUMENTS.bark_park;
    var bpm = theme.bpm * (wantFinal ? 1.18 : 1.0);
    var stepSec = 60 / bpm / 2;
    var LOOKAHEAD_SEC = 0.14;
    var nextStepTime = 0;
    var self = this;

    function scheduleStep(when) {
      var shift = self.finalLap ? 1 : 0;
      var i = self.stepIdx % theme.lead.length;
      var leadNote = theme.lead[i];
      var harmNote = theme.harm ? theme.harm[i % theme.harm.length] : 0;
      var bassNote = theme.bass[i % theme.bass.length];
      var drumCh = theme.drums ? theme.drums[i % theme.drums.length] : '.';

      if (self.isRetro()) {
        if (leadNote > 0) {
          var leadVol = theme.leadWave === 'sawtooth' ? 0.13 : (theme.leadWave === 'triangle' ? 0.24 : 0.17);
          self.playTone(mtof(leadNote + shift), stepSec * 0.84, theme.leadWave || 'square', leadVol, self.musicGain, null, when);
        }
        if (harmNote > 0) {
          var harmVol = theme.harmWave === 'sawtooth' ? 0.06 : 0.10;
          self.playTone(mtof(harmNote + shift), stepSec * 0.72, theme.harmWave || 'triangle', harmVol, self.musicGain, null, when);
        }
        if (bassNote > 0) {
          var bassVol = theme.bassWave === 'sawtooth' ? 0.14 : 0.28;
          self.playTone(mtof(bassNote + shift), stepSec * 0.90, theme.bassWave || 'triangle', bassVol, self.musicGain, null, when);
        }
      } else {
        if (leadNote > 0) {
          self.playInstrument(inst.lead, mtof(leadNote + shift), stepSec * 0.95, 0.20, true, when);
        }
        if (harmNote > 0) {
          self.playInstrument(inst.harm, mtof(harmNote + shift), stepSec * 0.82, 0.10, true, when);
        }
        if (bassNote > 0) {
          self.playInstrument(inst.bass, mtof(bassNote + shift), stepSec * 0.95, 0.28, false, when);
        }
      }
      if (drumCh && drumCh !== '.') self.playDrum(drumCh, when);
      self.stepIdx++;
    }

    // Hardware audio-clock lookahead scheduler (immune to Safari/iOS setInterval throttling!)
    function tickScheduler() {
      if (!self.ctx || self.muted || self.musicVol <= 0.01 || self.ctx.state !== 'running') {
        nextStepTime = 0;
        return;
      }
      var curT = self.ctx.currentTime;
      if (nextStepTime === 0 || nextStepTime < curT - 0.25) {
        nextStepTime = curT + 0.03;
      }
      var scheduled = 0;
      while (nextStepTime < curT + LOOKAHEAD_SEC && scheduled < 4) {
        scheduleStep(nextStepTime);
        nextStepTime += stepSec;
        scheduled++;
      }
    }

    tickScheduler();
    this.timerId = window.setInterval(tickScheduler, 25);
  };

  AudioEngine.prototype.setStarMusic = function (active) {
    if (active) {
      if (this.currentTheme === 'title' || this.currentTheme === 'victory') return;
      if (this.currentTheme !== 'catnip') {
        this.startMusic('catnip', false);
      }
    } else if (this.currentTheme === 'catnip') {
      var resumeTheme = this.baseTheme || 'bark_park';
      var resumeFinal = !!this.baseFinalLap;
      this.currentTheme = null;
      this.startMusic(resumeTheme, resumeFinal);
    }
  };

  AudioEngine.prototype.stopMusic = function () {
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTheme = null;
  };

  AudioEngine.prototype.sfxClick = function () {
    if (this.isRetro()) { this.playTone(660, 0.05, 'square', 0.18); return; }
    this.playTone(740, 0.035, 'triangle', 0.18, this.sfxGain, 980);
    this.playTone(1480, 0.025, 'sine', 0.09);
  };
  AudioEngine.prototype.sfxCountdown = function (isGo) {
    if (this.isRetro()) {
      if (isGo) this.playTone(880, 0.28, 'square', 0.32, this.sfxGain, 1046);
      else this.playTone(440, 0.14, 'square', 0.26);
      return;
    }
    if (isGo) {
      this.playTone(523.25, 0.30, 'triangle', 0.24, this.sfxGain, 523.25);
      this.playTone(659.25, 0.30, 'sawtooth', 0.14, this.sfxGain, 659.25);
      this.playTone(783.99, 0.32, 'triangle', 0.22, this.sfxGain, 1046.5);
    } else {
      this.playTone(440, 0.15, 'triangle', 0.26);
      this.playTone(880, 0.11, 'sine', 0.12);
    }
  };
  AudioEngine.prototype.sfxCoin = function () {
    var self = this;
    if (this.isRetro()) {
      this.playTone(988, 0.06, 'square', 0.2);
      window.setTimeout(function () { self.playTone(1319, 0.12, 'square', 0.2); }, 55);
      return;
    }
    this.playTone(987.77, 0.07, 'sine', 0.24);
    this.playTone(1975.5, 0.05, 'triangle', 0.10);
    window.setTimeout(function () {
      self.playTone(1318.5, 0.15, 'sine', 0.26);
      self.playTone(2637.0, 0.10, 'triangle', 0.11);
    }, 55);
  };
  AudioEngine.prototype.sfxBiscuitPack = function () {
    var self = this;
    var wave = this.isRetro() ? 'square' : 'triangle';
    [988, 1175, 1319, 1568].forEach(function (f, idx) {
      window.setTimeout(function () {
        self.playTone(f, 0.09, wave, 0.22);
        if (!self.isRetro()) self.playTone(f * 2, 0.06, 'sine', 0.09);
      }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxLoseBiscuits = function () {
    var self = this;
    var wave = this.isRetro() ? 'square' : 'triangle';
    [784, 622, 466].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.075, wave, 0.2); }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxHop = function () {
    if (this.isRetro()) { this.playTone(220, 0.07, 'triangle', 0.22, this.sfxGain, 440); return; }
    this.playTone(210, 0.085, 'sine', 0.26, this.sfxGain, 490);
    this.playHiFiNoise(0.045, 0.07, 'bandpass', 1100, 1.5);
  };
  AudioEngine.prototype.sfxBump = function () {
    if (this.isRetro()) { this.playTone(120, 0.08, 'triangle', 0.24, this.sfxGain, 65); return; }
    this.playTone(145, 0.095, 'sine', 0.30, this.sfxGain, 52);
    this.playHiFiNoise(0.06, 0.14, 'lowpass', 580, 1.0);
  };
  AudioEngine.prototype.sfxBoost = function () {
    if (this.isRetro()) {
      this.playTone(240, 0.26, 'sawtooth', 0.24, this.sfxGain, 760);
      this.playNoise(0.22, 0.14, 1800);
      return;
    }
    // Electric turbo turbine whoosh + harmonic swell!
    this.playTone(220, 0.30, 'sine', 0.22, this.sfxGain, 880);
    this.playTone(330, 0.28, 'triangle', 0.16, this.sfxGain, 1320);
    this.playHiFiNoise(0.28, 0.18, 'bandpass', 2400, 1.4);
  };
  AudioEngine.prototype.sfxItemTick = function () { this.playTone(520 + Math.random() * 340, 0.035, 'square', 0.12); };
  AudioEngine.prototype.sfxItemReady = function () {
    var self = this;
    this.playTone(587, 0.07, 'square', 0.22);
    window.setTimeout(function () { self.playTone(880, 0.12, 'square', 0.24); }, 65);
  };
  AudioEngine.prototype.sfxThrow = function () { this.playTone(520, 0.11, 'square', 0.22, this.sfxGain, 220); };
  AudioEngine.prototype.sfxTennisThrow = function () {
    if (this.isRetro()) { this.sfxThrow(); return; }
    // Authentic hollow felt-rubber tennis racquet "THWOCK!"
    this.playTone(310, 0.09, 'sine', 0.34, this.sfxGain, 145);
    this.playTone(620, 0.045, 'triangle', 0.16, this.sfxGain, 290);
    this.playHiFiNoise(0.055, 0.22, 'bandpass', 1850, 2.0);
  };
  AudioEngine.prototype.sfxTennisBounce = function () {
    if (this.isRetro()) { this.sfxBounce(); return; }
    // Crisp hollow rubber-ball "PONG!" wall rebound
    this.playTone(380, 0.085, 'sine', 0.28, this.sfxGain, 540);
    this.playHiFiNoise(0.035, 0.14, 'bandpass', 2200, 2.4);
  };
  AudioEngine.prototype.sfxSqueaky = function () {
    if (this.isRetro()) { this.sfxThrow(); return; }
    if (!this.ctx || this.muted) return;
    // Playful rubber dog-toy double-squeak ("SQUEAK-eeek!")
    var self = this;
    function oneSqueak(delayMs, baseHz, dur) {
      window.setTimeout(function () {
        if (!self.ctx || self.muted) return;
        var ctx = self.ctx;
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseHz * 0.78, now);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 1.32, now + dur * 0.45);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 0.92, now + dur);
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(baseHz * 1.15, now);
        bp.Q.value = 5.5;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.36, now + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(bp); bp.connect(g); g.connect(self.sfxGain);
        osc.start(now); osc.stop(now + dur + 0.02);
        self.playHiFiNoise(dur * 0.7, 0.09, 'bandpass', baseHz * 1.4, 3.5);
      }, delayMs);
    }
    oneSqueak(0, 1750, 0.095);
    oneSqueak(92, 2050, 0.115);
  };
  AudioEngine.prototype.sfxBounce = function () { this.playTone(340, 0.09, 'triangle', 0.22, this.sfxGain, 640); };
  AudioEngine.prototype.sfxHitSuccess = function () {
    var self = this;
    [659, 880, 1175].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.09, 'square', 0.22); }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxSpinout = function () {
    this.playTone(480, 0.32, 'sawtooth', 0.26, this.sfxGain, 110);
    this.playNoise(0.25, 0.18, 700);
  };
  AudioEngine.prototype.sfxSquirrel = function () {
    var self = this;
    if (this.isRetro()) {
      [980, 740, 1120, 660].forEach(function (f, idx) {
        window.setTimeout(function () { self.playTone(f, 0.06, 'square', 0.2); }, idx * 55);
      });
      return;
    }
    // Rapid chittering woodland squirrel chatter ("ch-ch-ch-krr-eeep!")
    var chirps = [
      { t: 0,   f1: 1650, f2: 2650, d: 0.045 },
      { t: 52,  f1: 1900, f2: 2950, d: 0.045 },
      { t: 105, f1: 1550, f2: 2450, d: 0.050 },
      { t: 165, f1: 2100, f2: 3150, d: 0.065 },
      { t: 235, f1: 2400, f2: 1450, d: 0.085 }
    ];
    chirps.forEach(function (c) {
      window.setTimeout(function () {
        self.playTone(c.f1, c.d, 'triangle', 0.24, self.sfxGain, c.f2);
        self.playHiFiNoise(c.d * 0.65, 0.12, 'bandpass', 3200, 3.0);
      }, c.t);
    });
  };
  AudioEngine.prototype.sfxTurkey = function () {
    var self = this;
    if (this.isRetro()) {
      [420, 580, 390, 560, 340].forEach(function (f, idx) {
        window.setTimeout(function () { self.playTone(f, 0.055, 'sawtooth', 0.18, self.sfxGain, f * 0.85); }, idx * 45);
      });
      return;
    }
    if (!this.ctx || this.muted) return;
    // Authentic fluttering turkey gobble ("gbl-gbl-gbl-gbl!")
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 0.38;
    var src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(340, now);
    src.frequency.exponentialRampToValueAtTime(215, now + dur);

    // Fast 29Hz gobble throat warble (FM + AM!)
    var wob = ctx.createOscillator();
    wob.frequency.value = 29;
    var wobFreqG = ctx.createGain();
    wobFreqG.gain.value = 88;
    wob.connect(wobFreqG);
    wobFreqG.connect(src.frequency);

    var formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(920, now);
    formant.frequency.exponentialRampToValueAtTime(620, now + dur);
    formant.Q.value = 3.6;

    var amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.42, now + 0.025);
    amp.gain.setValueAtTime(0.38, now + dur * 0.72);
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.03);

    src.connect(formant); formant.connect(amp); amp.connect(this.sfxGain);
    src.start(now); wob.start(now);
    src.stop(now + dur + 0.05); wob.stop(now + dur + 0.05);
    this.playHiFiNoise(0.14, 0.12, 'bandpass', 1400, 1.5);
  };
  AudioEngine.prototype.sfxTurkeyWarn = function () {
    var self = this;
    if (this.isRetro()) {
      [740, 988].forEach(function (f, idx) {
        window.setTimeout(function () { self.playTone(f, 0.08, 'square', 0.16); }, idx * 95);
      });
      return;
    }
    [784, 1046.5].forEach(function (f, idx) {
      window.setTimeout(function () {
        self.playTone(f, 0.09, 'triangle', 0.22);
        self.playTone(f * 1.5, 0.06, 'sine', 0.10);
      }, idx * 95);
    });
  };
  AudioEngine.prototype.sfxTurkeyHover = function () {
    var self = this;
    if (this.isRetro()) {
      [660, 880, 660, 988, 660, 1175].forEach(function (f, idx) {
        window.setTimeout(function () { self.playTone(f, 0.075, 'triangle', 0.18); }, idx * 140);
      });
      return;
    }
    // Tense accelerating lock-on chirps + fluttering wing-flap whooshes!
    [660, 880, 740, 1046, 880, 1318].forEach(function (f, idx) {
      window.setTimeout(function () {
        self.playTone(f, 0.08, 'triangle', 0.22);
        self.playHiFiNoise(0.07, 0.12, 'bandpass', 580 + idx * 90, 1.4);
      }, idx * 135);
    });
  };
  AudioEngine.prototype.sfxEggBlast = function () {
    if (this.isRetro()) {
      this.playTone(220, 0.28, 'sawtooth', 0.28, this.sfxGain, 55);
      this.playNoise(0.26, 0.24, 900);
      return;
    }
    // Deep punchy explosion boom + crisp cracking shell debris!
    this.playTone(170, 0.34, 'sine', 0.42, this.sfxGain, 36);
    this.playTone(260, 0.22, 'sawtooth', 0.18, this.sfxGain, 58);
    this.playHiFiNoise(0.32, 0.28, 'lowpass', 950, 1.0);
    this.playHiFiNoise(0.16, 0.22, 'bandpass', 2600, 1.8);
  };
  AudioEngine.prototype.sfxWaterSplash = function () {
    if (this.isRetro()) {
      this.playNoise(0.14, 0.16, 1800);
      return;
    }
    this.playHiFiNoise(0.20, 0.22, 'bandpass', 2100, 1.2);
    this.playHiFiNoise(0.14, 0.14, 'highpass', 3600, 0.9);
    this.playTone(320, 0.09, 'sine', 0.12, this.sfxGain, 640);
  };
  AudioEngine.prototype.sfxLeashShoot = function () {
    this.playTone(280, 0.14, 'triangle', 0.22, this.sfxGain, 840);
  };
  AudioEngine.prototype.sfxLeashSwap = function () {
    var self = this;
    [523, 784, 1046, 1319].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.08, 'square', 0.22); }, idx * 45);
    });
  };
  AudioEngine.prototype.sfxGiant = function () {
    var self = this;
    [196, 247, 294, 392, 523].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.11, 'sawtooth', 0.24, self.sfxGain, f * 1.12); }, idx * 60);
    });
  };
  AudioEngine.prototype.sfxFlatten = function () {
    this.playTone(420, 0.22, 'triangle', 0.28, this.sfxGain, 75);
    this.playNoise(0.16, 0.20, 620);
  };
  AudioEngine.prototype.sfxSauceSplat = function () {
    this.playNoise(0.24, 0.24, 850);
    this.playTone(300, 0.14, 'triangle', 0.22, this.sfxGain, 95);
    var self = this;
    window.setTimeout(function () { self.playNoise(0.14, 0.16, 1400); }, 80);
  };
  AudioEngine.prototype.sfxFreeze = function () {
    var self = this;
    [1318, 1568, 2093, 1760].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.09, 'triangle', 0.22, self.sfxGain, f * 1.06); }, idx * 35);
    });
    this.playNoise(0.14, 0.16, 2600);
  };
  AudioEngine.prototype.sfxLavaHop = function () {
    this.playTone(210, 0.16, 'sawtooth', 0.22, this.sfxGain, 560);
    this.playNoise(0.18, 0.22, 1600);
  };
  AudioEngine.prototype.sfxMudSplash = function () {
    this.playNoise(0.15, 0.20, 480);
    this.playTone(170, 0.12, 'triangle', 0.20, this.sfxGain, 82);
  };
  AudioEngine.prototype.sfxFurPoof = function () {
    this.playNoise(0.22, 0.20, 1150);
    this.playTone(230, 0.10, 'sine', 0.15, this.sfxGain, 95);
    var self = this;
    window.setTimeout(function () { self.playNoise(0.16, 0.12, 1800); }, 55);
  };
  AudioEngine.prototype.sfxMoo = function () {
    if (!this.ctx || this.muted) return;
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var sub = ctx.createOscillator();
    var flt = ctx.createBiquadFilter();
    var g = ctx.createGain();
    osc.type = 'sawtooth';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.linearRampToValueAtTime(162, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(102, now + 0.42);
    sub.frequency.setValueAtTime(64, now);
    sub.frequency.linearRampToValueAtTime(81, now + 0.11);
    sub.frequency.exponentialRampToValueAtTime(51, now + 0.42);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(420, now);
    flt.frequency.linearRampToValueAtTime(680, now + 0.12);
    flt.frequency.exponentialRampToValueAtTime(320, now + 0.42);
    flt.Q.value = 3.2;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.05);
    g.gain.setValueAtTime(0.22, now + 0.24);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    osc.connect(flt);
    sub.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    osc.start(now); sub.start(now);
    osc.stop(now + 0.45); sub.stop(now + 0.45);
  };
  AudioEngine.prototype.sfxLap = function (isFinal) {
    var notes = isFinal ? [523, 659, 784, 1046] : [523, 659, 784];
    var self = this;
    notes.forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.11, 'square', 0.26); }, idx * 80);
    });
  };
  // Expressive Vocal-Tract Formant Bark / Woof / Yap / Snort / Meow (Hi-Fi) + Original Chiptune (Retro)!
  AudioEngine.prototype.playFormantBark = function (pitch, pitchEnd, dur, isSnort) {
    if (!this.ctx || this.muted) return;
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var d = Math.max(0.11, dur || 0.15);

    // Glottal vocal cord source: rich sawtooth + chest sub-harmonic with authentic "ARF/WOOF" pitch-up-then-down arc
    var src = ctx.createOscillator();
    var sub = ctx.createOscillator();
    src.type = 'sawtooth';
    sub.type = 'triangle';
    var peakP = pitch * 1.18;
    src.frequency.setValueAtTime(pitch * 0.88, now);
    src.frequency.exponentialRampToValueAtTime(peakP, now + d * 0.24);
    src.frequency.exponentialRampToValueAtTime(Math.max(65, pitchEnd * 0.82), now + d);

    sub.frequency.setValueAtTime(pitch * 0.44, now);
    sub.frequency.exponentialRampToValueAtTime(peakP * 0.5, now + d * 0.24);
    sub.frequency.exponentialRampToValueAtTime(Math.max(40, pitchEnd * 0.42), now + d);

    // Slight vocal cord throat roughness (fast FM jitter)
    var rough = ctx.createOscillator();
    var roughG = ctx.createGain();
    rough.frequency.value = isSnort ? 34 : 26;
    roughG.gain.value = pitch * (isSnort ? 0.12 : 0.055);
    rough.connect(roughG);
    roughG.connect(src.frequency);

    // Parallel dual vocal-tract formants (F1 chest/mouth resonance + F2 snout formant)
    var sizeScale = Math.max(0.65, Math.min(1.55, pitch / 300));
    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = isSnort ? 4.2 : 3.2;
    f1.frequency.setValueAtTime(520 * sizeScale, now);
    f1.frequency.exponentialRampToValueAtTime(340 * sizeScale, now + d);

    var f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 3.8;
    f2.frequency.setValueAtTime(1280 * sizeScale, now);
    f2.frequency.exponentialRampToValueAtTime(860 * sizeScale, now + d);

    var f1G = ctx.createGain(); f1G.gain.value = 1.15;
    var f2G = ctx.createGain(); f2G.gain.value = 0.65;
    var subG = ctx.createGain(); subG.gain.value = 0.36;

    var env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.46, now + 0.015);
    env.gain.setValueAtTime(0.42, now + d * 0.48);
    env.gain.exponentialRampToValueAtTime(0.001, now + d + 0.03);

    src.connect(f1); src.connect(f2);
    f1.connect(f1G); f2.connect(f2G);
    f1G.connect(env); f2G.connect(env);
    sub.connect(subG); subG.connect(env);
    env.connect(this.sfxGain);

    src.start(now); sub.start(now); rough.start(now);
    src.stop(now + d + 0.04); sub.stop(now + d + 0.04); rough.stop(now + d + 0.04);

    // Breathy snout onset air puff ("h-WOOF!" / pug snort!)
    this.playHiFiNoise(isSnort ? 0.095 : 0.055, isSnort ? 0.24 : 0.14, 'bandpass', (isSnort ? 780 : 1250) * sizeScale, 2.2);
  };

  AudioEngine.prototype.playFormantMeow = function (pitch, pitchEnd, dur) {
    if (!this.ctx || this.muted) return;
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var d = Math.max(0.24, (dur || 0.22) * 1.32);
    var p0 = pitch || 580;
    var pEnd = pitchEnd || 440;

    // Harmonic vocal source (soft sawtooth + sine blend) with expressive "Mee-oww" pitch arch & natural vibrato
    var osc = ctx.createOscillator();
    var sine = ctx.createOscillator();
    osc.type = 'sawtooth';
    sine.type = 'sine';

    osc.frequency.setValueAtTime(p0 * 0.86, now);
    osc.frequency.exponentialRampToValueAtTime(p0 * 1.24, now + d * 0.34);
    osc.frequency.exponentialRampToValueAtTime(p0 * 1.05, now + d * 0.62);
    osc.frequency.exponentialRampToValueAtTime(pEnd * 0.86, now + d);

    sine.frequency.setValueAtTime(p0 * 0.86, now);
    sine.frequency.exponentialRampToValueAtTime(p0 * 1.24, now + d * 0.34);
    sine.frequency.exponentialRampToValueAtTime(p0 * 1.05, now + d * 0.62);
    sine.frequency.exponentialRampToValueAtTime(pEnd * 0.86, now + d);

    var vib = ctx.createOscillator();
    var vibG = ctx.createGain();
    vib.frequency.value = 6.2;
    vibG.gain.value = p0 * 0.018;
    vib.connect(vibG);
    vibG.connect(osc.frequency);
    vibG.connect(sine.frequency);

    // Vowel glide formant filters: "ee" (380/2300Hz) -> "aa/ow" (760/1220Hz) -> "oo" (420/860Hz)!
    var f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass'; f1.Q.value = 4.0;
    f1.frequency.setValueAtTime(380, now);
    f1.frequency.exponentialRampToValueAtTime(780, now + d * 0.42);
    f1.frequency.exponentialRampToValueAtTime(410, now + d);

    var f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass'; f2.Q.value = 4.6;
    f2.frequency.setValueAtTime(2250, now);
    f2.frequency.exponentialRampToValueAtTime(1240, now + d * 0.55);
    f2.frequency.exponentialRampToValueAtTime(840, now + d);

    var f1G = ctx.createGain(); f1G.gain.value = 1.05;
    var f2G = ctx.createGain(); f2G.gain.value = 0.78;
    var sineG = ctx.createGain(); sineG.gain.value = 0.28;

    var env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.42, now + d * 0.18);
    env.gain.setValueAtTime(0.38, now + d * 0.58);
    env.gain.exponentialRampToValueAtTime(0.001, now + d + 0.04);

    osc.connect(f1); osc.connect(f2);
    f1.connect(f1G); f2.connect(f2G);
    f1G.connect(env); f2G.connect(env);
    sine.connect(sineG); sineG.connect(env);
    env.connect(this.sfxGain);

    osc.start(now); sine.start(now); vib.start(now);
    osc.stop(now + d + 0.05); sine.stop(now + d + 0.05); vib.stop(now + d + 0.05);

    // Soft whispery cat-breath onset
    this.playHiFiNoise(0.06, 0.06, 'bandpass', 2800, 2.5);
  };

  AudioEngine.prototype.sfxPetVoice = function (voice) {
    if (!voice) return;
    if (!this.isRetro()) {
      if (voice.type === 'meow') {
        this.playFormantMeow(voice.pitch, voice.pitchEnd, voice.dur);
      } else if (voice.type === 'snort') {
        this.playFormantBark(voice.pitch, voice.pitchEnd, voice.dur, true);
      } else if (voice.type === 'yap') {
        var self = this;
        this.playFormantBark(voice.pitch, voice.pitchEnd, voice.dur * 0.92, false);
        window.setTimeout(function () {
          self.playFormantBark(voice.pitch * 1.08, voice.pitchEnd * 1.05, voice.dur * 0.85, false);
        }, 105);
      } else {
        this.playFormantBark(voice.pitch, voice.pitchEnd, voice.dur, false);
      }
      return;
    }

    // Classic Retro Chiptune Pet Voices
    if (voice.type === 'meow') {
      if (!this.ctx || this.muted) return;
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(430, now + 0.24);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (voice.type === 'snort') {
      this.playTone(voice.pitch, 0.09, 'sawtooth', 0.22, this.sfxGain, voice.pitchEnd);
      this.playNoise(0.08, 0.14, 900);
    } else {
      this.playTone(voice.pitch, voice.dur, 'sawtooth', 0.26, this.sfxGain, voice.pitchEnd);
      this.playNoise(voice.dur * 0.7, 0.12, voice.pitch * 2.5);
    }
  };

  window.MaxiCart.Audio = new AudioEngine();
})();
