// Lantern Academy's details, used by both SchoolTilaawah and Fruitful Deeds (fruitful-deeds/).
// This is the only file to change when something about the school changes.
window.SCHOOL = {
  name: 'Lantern Academy',
  headName: '',                                 // name on certificates until the owner types it in Fruitful Deeds
  ownerName: 'The owner',                       // shown on the Super admin page
  ownerHash: '424e441a6928218045ebb59c3e9ae6eeb68576b6bffd585615dea55b0a2d2867',   // SHA-256 of the owner's email (so the address itself is not published)
  firebase: { apiKey: 'AIzaSyCy7zNfaAnWmtuNMMXWxjeg5DYXQp9rsb4', authDomain: 'lantern-academy-b27c1.firebaseapp.com', projectId: 'lantern-academy-b27c1', storageBucket: 'lantern-academy-b27c1.firebasestorage.app', messagingSenderId: '413537557877', appId: '1:413537557877:web:e905b9a5f00244a9a6873c' },   // Lantern Academy's OWN Firebase project
  tracker: true,                                // Fruitful Deeds is in use, in the same Firebase project: one teacher login for both
  sync: null,                                   // null = people use the login the school gave them to sync their devices
  site: ''                                      // the website's address, ending in / (needed by the Android app)
};
