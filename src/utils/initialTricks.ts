import { CardTrick } from "../types";

export const INITIAL_TRICKS: CardTrick[] = [
  {
    id: "ambitious-card-id",
    title: "The Ambitious Card",
    creator: "Traditional Classic",
    category: "Sleight of Hand",
    difficulty: "Intermediate",
    effect: `A selected card is clearly placed into the middle of the deck, only to instantly rise back to the top of the pack. 

This is repeated multiple times under increasingly impossible constraints (e.g., placing the card in under spectator inspection, signing the card, bending it), culminating in the spectator placing it in the middle themselves and watching it jump back to the top of the deck.`,
    method: `1. **Phase 1 (The Basic Jump):** Have a card selected, signed, and returned. Control the card to the top (or use a **Double Lift** to show the selection, insert the *actual top card* (not selection) into the middle of the deck, and double-turnover to reveal it rose).
2. **Phase 2 (The Tilt):** Use Marlo's **Tilt** depth-illusion. Form a small break under the top card, slip the deck's second card into the back gap (making it look like it's going into the center). Flip the top card to show it has returned.
3. **Phase 3 (The Double Undercut / Shuffling control):** Show the card on the top, execute a pass or double undercut to place it in the center or control it back.
4. **Phase 4 (The Bent Card Jump):** Crimp or bend the signed selection. Tuck it in the center. The bend will cause an automatic gap; press down, and the snap will show it rose instantly.`,
    additionalNotes: "Pacing is absolutely key here. Make each rising phase different from the last. Do not repeat the exact same sleight more than twice in a row. Let the spectators examine the cards as appropriate to build high trust before carrying out the sleights.",
    gaffs: [],
    createdAt: "2026-06-19T12:00:00Z",
    isFavorite: true,
    tags: ["classic", "signature", "impromptu", "double lift", "signed card"]
  },
  {
    id: "out-of-this-world-id",
    title: "Out Of This World",
    creator: "Paul Curry",
    category: "Setup / Stack",
    difficulty: "Beginner",
    effect: `The magician hands a spectator a shuffled deck and asks them to deal the cards down into two piles based purely on intuition—red cards on one side, black cards on the other. 
 
Without looking at the faces, the spectator deals the entire deck. When turned over, the cards are perfectly separated into red and black piles!`,
    method: `1. **The Setup:** Arrange the deck beforehand so that all 26 red cards are in the top half, and all 26 black cards are in the bottom half (or vice versa).
2. **Phase 1 (The Initial Deal):** Hand two "leader" cards face-up to the table: one Red (e.g. Ten of Hearts) and one Black (e.g. Ten of Spades) to define Pile A and Pile B. Use the top half of the deck (which are all Red). Ask the spectator to deal cards face-down into either pile depending on their intuition. They are actually dealing red cards.
3. **Phase 2 (The Mid-point Switch):** When you approach the middle of the deck, halt the deal. Introduce two *new* helper/leader cards (this time, place a Black leader over the Red pile, and a Red leader over the Black pile) to represent a 'switch of frequency'. 
4. **Phase 3 (The Second Deal):** Resume dealing with the remaining half of the deck (all Black cards). Have the spectator deal according to the new leaders.
5. **Phase 4 (The Reveal):** Sweep the cards carefully. The double pile inversion naturally cancels out, leaving red cards perfectly grouped under the red leaders, and black under blacks.`,
    additionalNotes: "This was coined by Paul Curry and is widely regarded as one of the greatest card tricks of all time. Ensure you act confident and highlight that *they* separate the cards themselves, attributing the miracle to their own sixth sense.",
    gaffs: [],
    createdAt: "2026-06-18T10:00:00Z",
    isFavorite: true,
    tags: ["self-working", "paul curry", "mind-reading", "full-deck separation"]
  },
  {
    id: "chicago-opener-id",
    title: "The Chicago Opener (Red Hot Mama)",
    creator: "Frank Everhart",
    category: "Gaff / Gimmick",
    difficulty: "Intermediate",
    effect: `A spectator selects a card from a blue-backed deck. It is returned and shuffled. 

When the magician spreads the deck, one card has turned bright red! It is revealed to be the spectator's selected card. 

The red-backed card is placed aside on the table. A second spectator selects a card. It is returned. 

When the deck is spread, there is no red card... except for the one card that has been sitting on the table the whole time! It is flipped over—it is the second selected card!`,
    method: `1. **The Setup:** Place a red-backed card (e.g., Three of Clubs) on the bottom of your blue-backed deck. Find the blue-backed Three of Clubs and place it directly above the red-backed card.
2. **Phase 1:** Have a spectator select any card from the deck *except* the bottom card. Have them memorize it. Cut the deck in half, burying the bottom red card adjacent to their selection.
3. **Phase 2:** Spread the deck to reveal the single red-backed card. Cut the deck at the red card, bringing it to the top. Perform a **Double Lift** to show that the red card is their selection. Un-flip the double, and slide the *actual red card* (which is the Three of Clubs setup card) onto the table.
4. **Phase 3 (The Force):** Execute a **Hindu Force** or **Riffle Force** to force the blue-backed Three of Clubs on the second spectator. 
5. **Phase 4:** Return the card, shuffle, and spread. Show that no red card appears this time. Draw attention to the 'discarded' red card on the table. Spectator turns it over—it transposes magically into their second selection!`,
    additionalNotes: "This trick kills. Have a duplicate deck back handy. Because it requires one different colored card, it fits into most standard decks without needing heavy custom props.",
    gaffs: ["1x Red-backed card in blue deck (Duplicate card)"],
    createdAt: "2026-06-17T09:00:00Z",
    isFavorite: false,
    tags: ["transposition", "chicago", "gaff", "color change"]
  }
];
