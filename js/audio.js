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
    }
  };

  function AudioEngine() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.driftGain = null;
    this.driftFilter = null;
    this.musicVol = 0.65;
    this.sfxVol = 0.80;
    this.muted = false;

    this.currentTheme = null;
    this.finalLap = false;
    this.stepIdx = 0;
    this.timerId = null;
    this.unlocked = false;
  }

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
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Continuous engine hum
      this.engineOsc = this.ctx.createOscillator();
      var engFilter = this.ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 340;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 72;
      this.engineOsc.connect(engFilter);
      engFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();

      // Continuous subtle tire-screech filtered noise loop for powerslides!
      var nLen = this.ctx.sampleRate * 1;
      var nBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      var nd = nBuf.getChannelData(0);
      for (var i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
      var nSrc = this.ctx.createBufferSource();
      nSrc.buffer = nBuf;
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
    this.musicGain.gain.setTargetAtTime(this.musicVol * 0.28, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.45, now, 0.03);
  };

  AudioEngine.prototype.setSettings = function (s) {
    if (typeof s.musicVol === 'number') this.musicVol = s.musicVol;
    if (typeof s.sfxVol === 'number') this.sfxVol = s.sfxVol;
    if (typeof s.muted === 'boolean') this.muted = s.muted;
    this.applyVolumes();
  };

  AudioEngine.prototype.setEngine = function (active, speedFrac, boosting, drifting, driftCharge) {
    if (!this.ctx || !this.engineGain) return;
    var now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.05);
      if (this.driftGain) this.driftGain.gain.setTargetAtTime(0, now, 0.04);
      return;
    }
    var pitch = 62 + speedFrac * 96 + (boosting ? 36 : 0) + (drifting ? 14 : 0);
    this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.04);
    this.engineGain.gain.setTargetAtTime(0.08 + speedFrac * 0.06, now, 0.05);

    if (this.driftGain) {
      if (drifting && speedFrac > 0.35) {
        this.driftFilter.frequency.setTargetAtTime(1650 + Math.min(2.2, driftCharge || 0) * 420, now, 0.05);
        this.driftGain.gain.setTargetAtTime(0.075, now, 0.04);
      } else {
        this.driftGain.gain.setTargetAtTime(0, now, 0.04);
      }
    }
  };

  AudioEngine.prototype.playTone = function (freq, dur, type, vol, dest, freqEnd) {
    if (!this.ctx || this.muted) return;
    var now = this.ctx.currentTime;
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

  AudioEngine.prototype.playNoise = function (dur, vol, filterFreq, dest) {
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
    var now = this.ctx.currentTime;
    g.gain.setValueAtTime(vol || 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(now);
  };

  AudioEngine.prototype.playDrum = function (ch) {
    if (ch === 'K') this.playTone(135, 0.075, 'sine', 0.34, this.musicGain, 42);
    else if (ch === 'S') {
      this.playNoise(0.07, 0.14, 1750, this.musicGain);
      this.playTone(190, 0.04, 'triangle', 0.12, this.musicGain, 95);
    } else if (ch === 'H') this.playNoise(0.03, 0.06, 5200, this.musicGain);
    else if (ch === 'B') this.playNoise(0.045, 0.07, 7400, this.musicGain);
  };

  AudioEngine.prototype.startMusic = function (themeName, finalLap) {
    var wantFinal = !!finalLap;
    if (this.currentTheme === themeName && this.finalLap === wantFinal && this.timerId) return;
    this.stopMusic();
    this.currentTheme = themeName;
    this.finalLap = wantFinal;
    this.stepIdx = 0;
    var theme = THEMES[themeName] || THEMES.bark_park;
    var bpm = theme.bpm * (wantFinal ? 1.18 : 1.0);
    var stepMs = (60 / bpm / 2) * 1000;
    var self = this;

    this.timerId = window.setInterval(function () {
      if (!self.ctx || self.muted || self.musicVol <= 0.01 || self.ctx.state !== 'running') return;
      var shift = self.finalLap ? 1 : 0;
      var i = self.stepIdx % theme.lead.length;
      var leadNote = theme.lead[i];
      var harmNote = theme.harm ? theme.harm[i % theme.harm.length] : 0;
      var bassNote = theme.bass[i % theme.bass.length];
      var drumCh = theme.drums ? theme.drums[i % theme.drums.length] : '.';

      if (leadNote > 0) {
        var leadVol = theme.leadWave === 'sawtooth' ? 0.13 : (theme.leadWave === 'triangle' ? 0.24 : 0.17);
        self.playTone(mtof(leadNote + shift), stepMs * 0.00084, theme.leadWave || 'square', leadVol, self.musicGain);
      }
      if (harmNote > 0) {
        var harmVol = theme.harmWave === 'sawtooth' ? 0.06 : 0.10;
        self.playTone(mtof(harmNote + shift), stepMs * 0.00072, theme.harmWave || 'triangle', harmVol, self.musicGain);
      }
      if (bassNote > 0) {
        var bassVol = theme.bassWave === 'sawtooth' ? 0.14 : 0.28;
        self.playTone(mtof(bassNote + shift), stepMs * 0.0009, theme.bassWave || 'triangle', bassVol, self.musicGain);
      }
      if (drumCh && drumCh !== '.') self.playDrum(drumCh);
      self.stepIdx++;
    }, stepMs);
  };

  AudioEngine.prototype.stopMusic = function () {
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTheme = null;
  };

  AudioEngine.prototype.sfxClick = function () { this.playTone(660, 0.05, 'square', 0.18); };
  AudioEngine.prototype.sfxCountdown = function (isGo) {
    if (isGo) this.playTone(880, 0.28, 'square', 0.32, this.sfxGain, 1046);
    else this.playTone(440, 0.14, 'square', 0.26);
  };
  AudioEngine.prototype.sfxCoin = function () {
    var self = this;
    this.playTone(988, 0.06, 'square', 0.2);
    window.setTimeout(function () { self.playTone(1319, 0.12, 'square', 0.2); }, 55);
  };
  AudioEngine.prototype.sfxBiscuitPack = function () {
    var self = this;
    [988, 1175, 1319, 1568].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.08, 'square', 0.22); }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxLoseBiscuits = function () {
    var self = this;
    [784, 622, 466].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.07, 'square', 0.2); }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxHop = function () { this.playTone(220, 0.07, 'triangle', 0.22, this.sfxGain, 440); };
  AudioEngine.prototype.sfxBump = function () { this.playTone(120, 0.08, 'triangle', 0.24, this.sfxGain, 65); };
  AudioEngine.prototype.sfxBoost = function () {
    this.playTone(240, 0.26, 'sawtooth', 0.24, this.sfxGain, 760);
    this.playNoise(0.22, 0.14, 1800);
  };
  AudioEngine.prototype.sfxItemTick = function () { this.playTone(520 + Math.random() * 340, 0.035, 'square', 0.12); };
  AudioEngine.prototype.sfxItemReady = function () {
    var self = this;
    this.playTone(587, 0.07, 'square', 0.22);
    window.setTimeout(function () { self.playTone(880, 0.12, 'square', 0.24); }, 65);
  };
  AudioEngine.prototype.sfxThrow = function () { this.playTone(520, 0.11, 'square', 0.22, this.sfxGain, 220); };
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
    [980, 740, 1120, 660].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.06, 'square', 0.2); }, idx * 55);
    });
  };
  AudioEngine.prototype.sfxTurkey = function () {
    var self = this;
    [420, 580, 390, 560, 340].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.055, 'sawtooth', 0.18, self.sfxGain, f * 0.85); }, idx * 45);
    });
  };
  AudioEngine.prototype.sfxTurkeyWarn = function () {
    var self = this;
    [740, 988].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.08, 'square', 0.16); }, idx * 95);
    });
  };
  AudioEngine.prototype.sfxTurkeyHover = function () {
    var self = this;
    [660, 880, 660, 988, 660, 1175].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.075, 'triangle', 0.18); }, idx * 140);
    });
  };
  AudioEngine.prototype.sfxEggBlast = function () {
    this.playTone(220, 0.28, 'sawtooth', 0.28, this.sfxGain, 55);
    this.playNoise(0.26, 0.24, 900);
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
  AudioEngine.prototype.sfxLap = function (isFinal) {
    var notes = isFinal ? [523, 659, 784, 1046] : [523, 659, 784];
    var self = this;
    notes.forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.11, 'square', 0.26); }, idx * 80);
    });
  };
  AudioEngine.prototype.sfxPetVoice = function (voice) {
    if (!voice) return;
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
