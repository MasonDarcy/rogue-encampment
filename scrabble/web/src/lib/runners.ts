/**
 * The playing pieces as little animals, for the lawn.
 *
 * The seat sprites in characters.ts are busts: a face is what tells six pieces apart
 * in a list, but a face cannot run. These are whole animals in profile, facing right,
 * sixteen pixels by eleven, with two frames each: the stride, or for the frog the
 * crouch and the leap, and for the owl a blink.
 *
 * They use each character's own palette digits, so the fox on the lawn is the fox in
 * the seat list, plus a few extra shades of their own where a whole body needs more
 * than a face does (the far legs in shadow, a tabby's stripes).
 *
 * The stride also bobs: in the gathered frame the whole body sits a pixel lower, which
 * at this size is most of what makes a run read as a run rather than a slide.
 *
 * Same authoring rules as the busts: every row exactly sixteen characters, a digit
 * indexes the palette, `.` is transparent. verify-runners.ts prints them, which is the
 * only way to see pixel art written as text.
 */

export const RUNNER_WIDTH = 16;
export const RUNNER_HEIGHT = 11;

type Frame = readonly string[];

export interface RunnerArt {
  /** Two frames, drawn alternately while moving. The first is also the standing pose. */
  frames: readonly [Frame, Frame];
  /** Colours beyond the character's own palette, by digit. */
  extra?: Record<string, string>;
}

const BLANK = '.'.repeat(RUNNER_WIDTH);

/**
 * A four-legged runner: eight rows of body, then the legs.
 *
 * Mid-stride the legs are three rows long and spread; gathered, the body drops a row
 * and the legs are two rows, tucked under the hips and shoulders.
 */
function quadruped(body: Frame, apart: Frame, together: Frame, bodyGathered: Frame = body): readonly [Frame, Frame] {
  return [
    [...body, ...apart],
    [BLANK, ...bodyGathered, ...together],
  ];
}

/** Legs for a runner whose hips are at columns 3–4 and shoulders at 11–12: near leg, far leg, paw. */
const stride = (near: string, far: string, paw: string, farPaw = paw): { apart: Frame; together: Frame } => ({
  apart: [
    `..${near}..${far}....${far}..${near}..`,
    `.${near}....${far}..${far}....${near}.`,
    `.${paw}....${farPaw}..${farPaw}....${paw}.`,
  ],
  together: [
    `...${near}${far}......${far}${near}...`,
    `...${paw}${farPaw}......${farPaw}${paw}...`,
  ],
});

// A ginger tabby: tail up behind, stripes down the back, a white chest and white socks.
const cat = [
  '.7..........1..1',
  '.1..........1111',
  '.1.........11151',
  '..1........11134',
  '..1171717111113.',
  '...11111111113..',
  '...7111111117...',
  '...11......11...',
];
const catLegs = stride('1', '7', '3');

// A brown dog with a dark saddle and a floppy ear, and a tail that wags between frames.
const dog = [
  '1..........111..',
  '.1........14151.',
  '.1........141112',
  '..1......114333.',
  '..11144441111...',
  '..111444411113..',
  '...1111111111...',
  '...11......11...',
];
const dogWag = ['.1.........111..', ...dog.slice(1)];
const dogLegs = stride('1', '4', '4');

// A fox with its brush out behind, a cream tip and chest, and black socks.
const fox = [
  '............6.6.',
  '...........1111.',
  '.66........11511',
  '4666.......14442',
  '4466111111114...',
  '.461111111114...',
  '...1144444111...',
  '...11......11...',
];
const foxLegs = stride('1', '6', '2');

// A raccoon: ringed tail, the white brow over the dark mask, dark legs and a hunch.
const raccoon = [
  '............1..1',
  '4..........13331',
  '3.........114544',
  '4........1111332',
  '.3111111111111..',
  '..41111111111...',
  '...1111111111...',
  '...44......44...',
];
const raccoonLegs = stride('4', '2', '4', '2');

export const RUNNER_ART: Record<string, RunnerArt> = {
  cat: { frames: quadruped(cat, catLegs.apart, catLegs.together), extra: { 7: '#b8743a' } },
  dog: { frames: quadruped(dog, dogLegs.apart, dogLegs.together, dogWag) },
  fox: { frames: quadruped(fox, foxLegs.apart, foxLegs.together) },
  raccoon: { frames: quadruped(raccoon, raccoonLegs.apart, raccoonLegs.together) },

  // Face on, then the same with its eyes shut: the owl hops about slowly and blinks.
  owl: {
    frames: [
      [
        '.....6.....6....',
        '.....1111111....',
        '....135313531...',
        '....113343311...',
        '...61111411116..',
        '...61313131316..',
        '...66131313166..',
        '....611111116...',
        '.....6111116....',
        '......4..4......',
        '.....44..44.....',
      ],
      [
        '.....6.....6....',
        '.....1111111....',
        '....136313631...',
        '....113343311...',
        '...61111411116..',
        '...61313131316..',
        '...66131313166..',
        '....611111116...',
        '.....6111116....',
        '......4..4......',
        '.....44..44.....',
      ],
    ],
  },

  // The parrot side on, its long yellow-and-blue tail behind it, bobbing as it hops.
  parrot: {
    frames: [
      [
        BLANK,
        '..........222...',
        '.........21112..',
        '........2113532.',
        '........2113344.',
        '.......211113462',
        '......2777111266',
        '....227788811...',
        '..2888877711....',
        '288.....44......',
        '8.......44......',
      ],
      [
        '..........222...',
        '.........21112..',
        '........2113532.',
        '........2113344.',
        '.......211113462',
        '......2777111266',
        '....227788811...',
        '..2888877711....',
        '288......4......',
        '8.......4.4.....',
        BLANK,
      ],
    ],
  },

  // Sitting crouched with its spots and pale throat, then mid-leap, back legs thrown out behind.
  frog: {
    frames: [
      [
        BLANK,
        BLANK,
        BLANK,
        BLANK,
        '..........353...',
        '.....111111111..',
        '...111411141111.',
        '..4111111166666.',
        '.44411111666....',
        '.444......11....',
        '.4444.....1.1...',
      ],
      [
        BLANK,
        '...........353..',
        '.......11111111.',
        '....11141111411.',
        '..11111111166661',
        '.441.........1..',
        '44............1.',
        '4...............',
        BLANK,
        BLANK,
        BLANK,
      ],
    ],
  },
};
