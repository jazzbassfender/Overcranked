# Overcranked

A small arcade dodge game made for the MFG Gambler's Jam. The theme was
"cranked to 11", so the whole game cranks itself up: you're a little bot stuck
in a machine, dodging mines while the difficulty dial climbs from 1 all the way
to 11 and the screen fills with more and more of them.

Made with [Kaplay](https://kaplayjs.com).

## How to play

- Move with WASD or the arrow keys
- Dodge the spinning mines
- You get 3 hearts, so you can take a few hits
- The crank goes up every few seconds and it only gets worse from there

See how long you can last.

## Screenshots

![title screen](screenshot1.jpg)
![gameplay](screenshot2.jpg)

## Running it locally

It's a browser game but it has to be served, not opened straight from the file
(otherwise the browser blocks the sprites from loading). Easiest way is Python:

    python -m http.server

then open http://localhost:8000 in your browser.

Or just play it on itch: https://huluhulu56.itch.io/overcranked

## Credits

- Font: "Press Start 2P" by CodeMan38 - SIL Open Font License
- Engine: Kaplay - MIT License
- Art and code made during the jam
