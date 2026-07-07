import { SleightDefinition } from "../types";

export const SLEIGHT_DEFINITIONS: SleightDefinition[] = [
  {
    name: "Double Lift",
    category: "Double Lift",
    description: "The act of turning over two cards at once as a single card. This is the cornerstone of modern card magic.",
    steps: [
      "Obtain a pinky break beneath the top two cards of the deck using a pinky count or bevel glide.",
      "Grip the top two cards at the diagonal corners with your dominant hand.",
      "Flip both cards over as one single card onto the deck, letting them overhang slightly for easy retrieval.",
      "Flip them face down again when needed, then slide the *actual top card* away, keeping the secret selection on top."
    ],
    tips: [
      "Keep your hands relaxed. Excess tension is a dead giveaway.",
      "Do not look at your hands while obtaining the break; use misdirection."
    ]
  },
  {
    name: "Elmsley Count",
    category: "Count",
    description: "A false hand count of a small packet (usually 4 cards) that hides the face or back of the third card while keeping the order consistent.",
    steps: [
      "Hold the four cards in mechanic's grip or pinch grip in your right hand.",
      "Peel the first card off into your left hand.",
      "As you peel the second card, secretly slide the first card *back under the packet* in your right hand, while simultaneously peeling the top two cards as a single block.",
      "Count the last two cards normally. You have counted 4 cards, but completely hidden one card."
    ],
    tips: [
      "Maintain a steady, rhythmic count (1, 2, 3, 4). A hesitation at card count 2 breaks the illusion.",
      "Keep the cards aligned squared when sliding the block."
    ]
  },
  {
    name: "Classic Pass",
    category: "Control",
    description: "An invisible transfer of the lower half of the deck to the top, effectively reversing a cut under the cover of a natural hand movement.",
    steps: [
      "Insert a selection in the middle, and hold a pinky break above it.",
      "Grip the lower packet with your right hand and the upper packet with your left hand.",
      "Tilt the deck slightly forward to hide angles, then slide the bottom packet out, up, and around the top packet under the cover of a brief hand shake or tilt.",
      "Square the deck. The selection is now on top."
    ],
    tips: [
      "Do not rush the pass. It is better to have it slow and silent than fast and clicky.",
      "A classic pass is hard to master. Use a ribbon spread or fake shuffle cover for easier alternatives."
    ]
  },
  {
    name: "Pinky Count",
    category: "Count",
    description: "A secret method of counting cards from the top of the deck using the pinky finger of the hand holding the deck.",
    steps: [
      "Hold the deck in a tight mechanic's grip in your off-hand.",
      "Apply pressure on the top-right corner with your thumb, beveling the cards slightly to the right.",
      "Use your pinky finger at the bottom corner of the deck to pull down and release card corners one-by-one.",
      "Stop when you have counted the desired number of cards (usually 1 or 2) and slide your pinky tip into the gap to secure a break."
    ],
    tips: [
      "This is a silent, un-telegraphed move. Practice until you can count 2 cards in a split second.",
      "Relax your wrist to keep the cards from springing loudly."
    ]
  },
  {
    name: "Pinky Break",
    category: "Control",
    description: "A fundamental technique of holding a small physical gap in the deck with the tip of the pinky finger to remember a card location.",
    steps: [
      "Keep the flesh of the pinky finger inserted between two packets of cards.",
      "Maintain the break heavily at the inner-back of the deck, while keeping the front and sides of the deck perfectly squared to spectators."
    ],
    tips: [
      "Always stand at an angle where the rear of the deck is hidden.",
      "Never look down at your pinky to check if the break is visible."
    ]
  }
];
