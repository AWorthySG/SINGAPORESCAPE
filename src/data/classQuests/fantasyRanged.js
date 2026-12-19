// Class jobs for the fantasy ranged, magic and dance classes: merchant, archer,
// ranger, pistoler, sniper, ninja, wizard, sorcerer, priest, zealot, dancer.
// Format: index.js; writing guide: docs/class-quests.md.
export const CLASS_QUESTS = {
  // Wards, runes and spell-lights for the town.
  wizard: {
    life: 'enchanting',
    quests: [
      {
        id: 'cq_wizard_paper_wards', name: 'Paper Wards', giver: 'town_chinatown_xiu',
        desc: 'Press paper for lantern wards in Chinatown and put out the wisps that keep blowing them out.',
        offer: 'A wizard’s ward holds best on fresh reed paper. Press two sheets in Lantern Court and I’ll paint the sigils. The will-o’-wisps keep snuffing the lanterns, so see them off too.',
        thanks: 'The wards glow a soft blue. No wisp will come near the lane tonight.',
        steps: [
          { kind: 'give', item: 'reed_paper', qty: 2, zone: 'Chinatown',
            via: [{ need: 'paper_reed', qty: 2, obj: 'mint_verge' }, { obj: 'paper_press', make: true }],
            text: 'Press two sheets of reed paper for Xiu Lan’s wards', label: 'Two sheets, ready for sigils.',
            say: 'Lovely and even. I’ll paint while you deal with the wisps.' },
          { kind: 'kill', family: 'will_o_wisp', qty: 4, text: 'Put out the will-o’-wisps snuffing the lanterns' },
          { kind: 'talk', text: 'Tell Xiu Lan the wisps are gone', reply: 'The wisps won’t trouble your lanterns.',
            say: 'Then let’s hang the wards. Your spells and my paper, a good pair.' },
        ],
      },
      {
        id: 'cq_wizard_rune_restock', name: 'Rune Restock', giver: 'rq_madam_tan', effort: 1.2,
        desc: 'Restock Ah Beng’s travelling chest with mind runes and test a mosquito-repelling charm.',
        offer: 'Ah Beng carries my remedies to the villages, and he wants a charm against mosquitoes. Buy twenty mind runes at the Chinatown magic shop for his chest, then try the charm on a few of the pests.',
        thanks: 'The charm works and the chest is stocked. You may teach me a cantrip one day.',
        steps: [
          { kind: 'give', to: 'town_chinatown_beng', item: 'mind_rune', qty: 20, via: [{ shop: 'mage' }], zone: 'Chinatown',
            text: 'Buy twenty mind runes and pack them in Ah Beng’s chest', label: 'Twenty mind runes for the chest.',
            say: 'Bottom drawer, under the heavy jars, so the chest won’t tip. Now go and try that charm.' },
          { kind: 'kill', family: 'mosquito', qty: 5, text: 'Test the repelling charm on mosquitoes' },
          { kind: 'talk', text: 'Tell Madam Tan the charm works', reply: 'The mosquitoes fled from the charm.',
            say: 'Good. I’ll write it into my book, with your name in the margin.' },
        ],
      },
      {
        id: 'cq_wizard_bay_lights', name: 'Spell-Lights for the Bay', giver: 'town_marina_imran', effort: 1.3,
        desc: 'Bring air runes for the night show’s spell-lights and shoo the imps off the stage.',
        offer: 'The night show needs spell-lights over the water, and Celia says only a wizard can keep them lit. She needs thirty air runes from the magic shop here. Mind the imps; they love anything that sparkles.',
        thanks: 'The lights danced over the bay all night. The crowd thought it was part of the act.',
        steps: [
          { kind: 'give', to: 'town_marina_celia', item: 'air_rune', qty: 30, via: [{ shop: 'mage' }], zone: 'Marina Bay',
            text: 'Buy thirty air runes for Celia Tan’s spell-lights', label: 'Thirty air runes for the lights.',
            say: 'Perfect. I’ll lay them out along the railing. Can you keep the imps away while I do?' },
          { kind: 'kill', family: 'imp', qty: 4, text: 'Shoo the imps away from the stage' },
          { kind: 'talk', text: 'Tell Imran Low the lights are ready', reply: 'The spell-lights are ready over the water.',
            say: 'Then we play the first song in the light you made. Stay for it.' },
        ],
      },
    ],
  },
};
