/** Short answers in our own words; the wiki and the Storyteller have the last word. */
export const RULES: { title: string; text: string }[] = [
  {
    title: "How does an execution happen?",
    text: "A nominee needs votes from at least half of the living players, rounded up, and more votes than anyone else that day. Living Travellers count.",
  },
  {
    title: "What if there is a tie?",
    text: "Nobody is about to die. A later nominee with more votes than the tie can still be executed that day.",
  },
  {
    title: "Who can nominate?",
    text: "Each living player may nominate once a day, and each player may be nominated once a day. The dead cannot nominate, but can be nominated.",
  },
  {
    title: "How do ghost votes work?",
    text: "A dead player has one vote left for the rest of the game. It is spent as soon as it is counted.",
  },
  {
    title: "How does exile work?",
    text: "Anyone, alive or dead, may call for a Traveller to be exiled. It needs half of all players, dead included. It is not an execution, costs no ghost votes, and abilities cannot affect it.",
  },
  {
    title: "When does the game end?",
    text: "Good wins when the Demon is dead. Evil wins when only two players are alive, not counting Travellers. The dead win or lose with their team.",
  },
  {
    title: "Drunk and poisoned: what is the difference?",
    text: "Almost none. Either way the ability does not work, the player is not told, and a once-only ability is still used up. Their causes and how long they last can differ.",
  },
  {
    title: "Is their information always false?",
    text: "No. The Storyteller may give anything, true or false. Only a few characters, such as the Vortox, make it always false.",
  },
  {
    title: "What does the asterisk after an ability's night mean?",
    text: "Every night except the first.",
  },
  {
    title: "What is madness?",
    text: "You must honestly try to convince people of something. Silence, winks or hints that you are being forced do not count, and the Storyteller may punish you.",
  },
  {
    title: "What are the three bluffs?",
    text: "With seven or more players, the Demon learns three good characters that are not in play and are safe to claim.",
  },
  {
    title: "What are jinxes?",
    text: "Extra rules for two characters that clash. They apply only when both are on the script.",
  },
];
