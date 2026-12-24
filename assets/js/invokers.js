// Polyfill for the command and commandfor attributes on buttons (Invoker
// Commands), which open and close the site's dialogs. Built as its own file
// in baseof.html and loaded by main.js only in browsers that lack them, so
// browsers with native support never download it.
import 'invokers-polyfill';
