// Every game on the site. To add one:
//   1. append an entry here (`upload` is the number in its itch.io embed URL)
//   2. drop an 800x500 screenshot at static/games/<slug>.webp
export const categories = [
  { id: "3d", label: "3D" },
  { id: "2d", label: "2D" },
  { id: "2p", label: "2 Player" },
];

export const games = [
  { title: "Pacman 3D", slug: "pacman-3d", category: "3d", upload: 17771690 },
  { title: "Wack-A-Pac", slug: "wack-a-pac", category: "2d", upload: 18067222 },
  { title: "Pong", slug: "pong", category: "2p", upload: 10618437 },
  { title: "Frogs", slug: "frogs", category: "3d", upload: 10799966 },
  { title: "Space Invaders", slug: "space-invaders", category: "2d", upload: 10618482 },
  { title: "Snake 3D", slug: "snake-3d", category: "3d", upload: 10799846 },
  { title: "Frogger", slug: "frogger", category: "2d", upload: 10618624 },
  { title: "Roller 3D", slug: "roller-3d", category: "3d", upload: 10515375 },
  { title: "Ms Pacman", slug: "ms-pacman", category: "2d", upload: 10619079 },
  { title: "Crazy Mazy", slug: "crazy-mazy", category: "3d", upload: 18063050 },
  { title: "Pac-Catch", slug: "pac-catch", category: "2d", upload: 18062082 },
  { title: "Obstacle Course 3D", slug: "obstacle-course-3d", category: "3d", upload: 10710316 },
  { title: "Sukoban", slug: "sukoban", category: "2d", upload: 10618539 },
  { title: "Pacman Roll Course", slug: "pacman-roll-course", category: "3d", upload: 10496710 },
  { title: "Killer The Cat", slug: "killer-the-cat", category: "2d", upload: 10618809 },
  { title: "Splat", slug: "splat", category: "3d", upload: 10813055 },
  { title: "Deep Sea Diving", slug: "deep-sea-diving", category: "2d", upload: 10618659 },
];

export const thumbnail = (game) =>
  `${import.meta.env.BASE_URL}games/${game.slug}.webp`;

// `color` is the background itch.io paints around the game; it matches --ink.
export const embedUrl = (game) =>
  `https://itch.io/embed-upload/${game.upload}?color=101b26`;
