// A way of speaking. Copy this file, rename it, and listen with:
//   node bin/open-reelmaker.js say yourname "Any sentence you like."
export default {
  name: 'template',
  title: 'What people see in the app',
  about: 'One line on how it feels. The writer reads this to pick a voice.',
  goodFor: ['one', 'two'],
  // which built-in voices to mix, and how much of each. Names are Kokoro's own.
  blend: { en: { af_heart: 1 }, fil: { ef_dora: 1 } },
  speed: 1.08, // 1 is slow for a reel, 1.25 is as fast as it stays clear
  pitch: 1, // 0.85 is very deep, 1.3 is a cartoon
  pause: 0, // extra seconds after a comma or full stop inside a line
  gap: 0, // extra seconds between lines
  warm: 0, // more low end, in dB
  bright: 0, // more top end, in dB
  squash: 0, // 0 to 1: how much quiet and loud parts are evened out, like radio
  room: 0, // 0 to 1: how much of a room you hear
  through: '', // what the voice has been through: phone, radio, megaphone, robot, cave ... all of them are in src/voice/through.js
};
