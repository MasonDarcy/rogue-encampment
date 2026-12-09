/**
 * Rotating quotes.
 *
 * Rules this file follows:
 * - Every original text was checked against a primary or scholarly source (see `checked`).
 * - Translations are only included when they are published translations with a named
 *   translator. No translations were written for this app. When no published translation
 *   exists for the reader's language, the quote is shown in its original (or, for Russian,
 *   in its published English translation) with a note saying so.
 * - Dickinson poems are numbered after R. W. Franklin (Fr).
 */

export type Author =
  | 'dickinson' | 'dostoevsky' | 'hildegard' | 'sisi' | 'jane' | 'axel'
  | 'robert' | 'clara' | 'brahms' | 'bible';
export type TextLang = 'en' | 'de' | 'la' | 'ru' | 'he' | 'grc';

export interface Credit {
  en: string;
  de: string;
}

export interface Rendering {
  text: string;
  /** Translator and the edition the translation was checked in. */
  by: Credit;
}

export interface Quote {
  id: string;
  author: Author;
  origLang: TextLang;
  /** Original text, when it was verified (not stored for Russian originals). */
  original?: string;
  /** Published English translation (omit when the original is English). */
  en?: Rendering;
  /** Published German translation (omit when the original is German). */
  de?: Rendering;
  /** The work the quote comes from. */
  source: Credit;
  /** Where the wording was checked. */
  checked: string;
  /** Said by someone we know rather than published: shown as said, with no source or translation note. */
  personal?: boolean;
  /** The original exists but its wording could not be checked, so only the published translation is shown. */
  originalUnverified?: boolean;
}

export const AUTHORS: Record<Author, Credit> = {
  dickinson: { en: 'Emily Dickinson', de: 'Emily Dickinson' },
  dostoevsky: { en: 'Fyodor Dostoevsky', de: 'Fjodor Dostojewski' },
  hildegard: { en: 'Hildegard of Bingen', de: 'Hildegard von Bingen' },
  sisi: { en: 'Empress Elisabeth of Austria (Sisi)', de: 'Kaiserin Elisabeth von Österreich (Sisi)' },
  jane: { en: 'Jane', de: 'Jane' },
  axel: { en: 'Axel', de: 'Axel' },
  robert: { en: 'Robert Schumann', de: 'Robert Schumann' },
  clara: { en: 'Clara Schumann', de: 'Clara Schumann' },
  brahms: { en: 'Johannes Brahms', de: 'Johannes Brahms' },
  bible: { en: 'The Bible', de: 'Die Bibel' },
};

const L = (...lines: string[]) => lines.join('\n');

// ───────────────────────── shared credits ─────────────────────────

const FRANKLIN = 'The Poems of Emily Dickinson: Reading Edition, ed. R. W. Franklin (Harvard, 1999)';
const KUEBLER: Credit = {
  en: 'German translation by Gunhild Kübler, Emily Dickinson: Sämtliche Gedichte (Hanser, Munich 2015)',
  de: 'Übersetzung: Gunhild Kübler, in: Emily Dickinson, Sämtliche Gedichte. Zweisprachig (Carl Hanser Verlag, München 2015)',
};
const KUEBLER_CHECK = 'Hanser publisher sample of Sämtliche Gedichte (ISBN 978-3-446-24730-7), via lesejury.de';

const GARNETT: Credit = { en: 'Translated by Constance Garnett', de: 'Englische Übersetzung: Constance Garnett' };
const MARTIN: Credit = { en: 'Translated by Eva Martin', de: 'Englische Übersetzung: Eva Martin' };
const ROEHL_KARAMASOW: Credit = {
  en: 'German translation by Hermann Röhl',
  de: 'Übersetzung: Hermann Röhl (Die Brüder Karamasow, Projekt Gutenberg-DE)',
};
const ROEHL_IDIOT: Credit = {
  en: 'German translation by Hermann Röhl (Aufbau-Verlag, Berlin 1958)',
  de: 'Übersetzung: Hermann Röhl (Der Idiot, Aufbau-Verlag, Berlin 1958)',
};
const ROEHL_SCHULD: Credit = {
  en: 'German translation by Hermann Röhl (Aufbau-Verlag, 1956)',
  de: 'Übersetzung: Hermann Röhl (Schuld und Sühne, Aufbau-Verlag 1956)',
};

const CAMPBELL: Credit = {
  en: 'Translated by Nathaniel M. Campbell; Latin after Beverly Lomer and Barbara Newman',
  de: 'Englische Übersetzung: Nathaniel M. Campbell; Latein nach Beverly Lomer und Barbara Newman',
};
const KRAUSS: Credit = {
  en: 'German translation by Karin and Stefan Krauß (Sequentia, “Canticles of Ecstasy” lyrics)',
  de: 'Übersetzung: Karin und Stefan Krauß (Sequentia, Gesangstexte zu „Canticles of Ecstasy“)',
};
const hasler = (album: string): Credit => ({
  en: `German translation by Peter Hasler (Sequentia, “${album}” lyrics)`,
  de: `Übersetzung: Peter Hasler (Sequentia, Gesangstexte zu „${album}“)`,
});
const HS = 'International Society of Hildegard von Bingen Studies (hildegard-society.org)';
const SEQ = 'Sequentia, Hildegard von Bingen – Lyrics/Gesangstexte (sequentia.org)';

const symphonia = (title: string): Credit => ({ en: `Symphonia, “${title}”`, de: `Symphonia, „${title}“` });

const HAMANN = (page: number, noteEn = '', noteDe = ''): Credit => ({
  en: `Poem${noteEn}; Brigitte Hamann (ed.), Kaiserin Elisabeth. Das poetische Tagebuch (Vienna 1984), p. ${page}`,
  de: `Gedicht${noteDe}; Brigitte Hamann (Hg.), Kaiserin Elisabeth. Das poetische Tagebuch (Wien 1984), S. ${page}`,
});
const VOCELKA_CHECK = 'Michaela und Karl Vocelka, Sisi. Leben und Legende einer Kaiserin (C.H. Beck), publisher sample';
const CHRISTOMANOS: Credit = {
  en: 'Recorded by Constantin Christomanos, Tagebuchblätter (Vienna 1899)',
  de: 'Aufgezeichnet von Constantin Christomanos, Tagebuchblätter (Wien 1899)',
};
const CHRISTOMANOS_CHECK =
  'German as quoted by Stefan Haderer, Wiener Zeitung, 13 June 2020 (Austria-Forum); confirmed in the French edition (1900, Project Gutenberg #69194)';


const PIERSON: Credit = {
  en: 'Translated by Henry Hugo Pierson (J. Schuberth & Co., 1860)',
  de: 'Englische Übersetzung: Henry Hugo Pierson (J. Schuberth & Co., 1860)',
};
const SCHUMANN_RULES: Credit = { en: 'Advice to Young Musicians (1850)', de: 'Musikalische Haus- und Lebensregeln (1850)' };
const SCHUMANN_CHECK = 'Project Gutenberg #28219 (Schuberth edition, German with Pierson’s 1860 English)';
const HENSCHEL: Credit = {
  en: 'As recorded by George Henschel, Personal Recollections of Johannes Brahms (1907)',
  de: 'Aufgezeichnet von George Henschel, Personal Recollections of Johannes Brahms (1907)',
};
const HENSCHEL_CHECK = 'Henschel (Boston: Badger, 1907), archive.org bub_gb_BfsLAQAAIAAJ';
const HADOW: Credit = {
  en: 'Translated by Grace E. Hadow (Macmillan, 1913)',
  de: 'Englische Übersetzung: Grace E. Hadow (Macmillan, 1913)',
};
const KJV: Credit = { en: 'King James Version (1611)', de: 'King-James-Bibel (1611)' };
const LUTHER: Credit = { en: 'German: Luther Bible, 1912 revision', de: 'Lutherbibel 1912' };
const BIBLE_CHECK = 'KJV via api.getbible.net; Luther 1912 via bolls.life';

export const QUOTES: Quote[] = [
  // ───────────────────────────── Emily Dickinson ─────────────────────────────
  {
    id: 'd-hope', author: 'dickinson', origLang: 'en',
    original: L('“Hope” is the thing with feathers -', 'That perches in the soul -', 'And sings the tune without the words -', 'And never stops - at all -'),
    source: { en: `Fr 314 · ${FRANKLIN}`, de: `Fr 314 · ${FRANKLIN}` },
    checked: 'poetryfoundation.org/poems/42889',
  },
  {
    id: 'd-slant', author: 'dickinson', origLang: 'en',
    original: L("There's a certain Slant of light,", 'Winter Afternoons -', 'That oppresses, like the Heft', 'Of Cathedral Tunes -'),
    source: { en: `Fr 320 · ${FRANKLIN}`, de: `Fr 320 · ${FRANKLIN}` },
    checked: 'poetryfoundation.org/poems/45723',
  },
  {
    id: 'd-forever', author: 'dickinson', origLang: 'en',
    original: L('Forever - is composed of Nows -', '‘Tis not a different time -', 'Except for Infiniteness -', 'And Latitude of Home -'),
    source: { en: `Fr 690 · ${FRANKLIN}`, de: `Fr 690 · ${FRANKLIN}` },
    checked: 'poetryfoundation.org/poems/52202',
  },
  {
    id: 'd-bird', author: 'dickinson', origLang: 'en',
    original: L('I have a Bird in spring', 'Which for myself doth sing -', 'The spring decoys.', 'And as the summer nears -', 'And as the Rose appears,', 'Robin is gone.'),
    de: { text: L('Ein Vöglein habe ich', 'Im Frühling ganz für mich -', 'Es lockt der Lenz.', 'Und ist der Sommer nah -', 'Und ist die Rose da,', 'Ist Robin fort.'), by: KUEBLER },
    source: { en: `Fr 4 · ${FRANKLIN}`, de: `Fr 4 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-june', author: 'dickinson', origLang: 'en',
    original: L('She did not sing as we did -', 'It was a different tune -', 'Herself to her a music', 'As Bumble bee of June.'),
    de: { text: L('Sie sang nicht so wie wir -', 'Es war ein andres Lied -', 'Wie eine Juni-Hummel', 'War sie sich selbst Musik.'), by: KUEBLER },
    source: { en: `Fr 5 · ${FRANKLIN}`, de: `Fr 5 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-summer', author: 'dickinson', origLang: 'en',
    original: L('Summer for thee, grant I may be', 'When Summer days are flown!', 'Thy music still, when Whippowil', 'And Oriole - are done!'),
    de: { text: L('So lass mich dir der Sommer sein,', 'Wenn Sommer ging davon!', 'Musik für dich, wenn Whippowil', 'Verstummt ist - und Pirol!'), by: KUEBLER },
    source: { en: `Fr 7 · ${FRANKLIN}`, de: `Fr 7 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-roses', author: 'dickinson', origLang: 'en',
    original: L('When Roses cease to bloom, Sir,', 'And Violets are done -', 'When Bumblebees in solemn flight', 'Have passed beyond the Sun -'),
    de: { text: L('Wenn Rosen nicht mehr blühn, Sir,', 'Und Veilchen fertig sind -', 'Wenn feierlich der Hummeln Zug', 'Jenseits der Sonn verschwand -'), by: KUEBLER },
    source: { en: `Fr 8 · ${FRANKLIN}`, de: `Fr 8 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-rose', author: 'dickinson', origLang: 'en',
    original: L('Only a Bee will miss it -', 'Only a Butterfly,', 'Hastening from far journey -', 'On it’s breast to lie -'),
    de: { text: L('Nur einer Biene fehlt sie -', 'Nur einem Schmetterling,', 'Der hergeeilt von Weitem -', 'An ihrer Brust gern hing -'), by: KUEBLER },
    source: { en: `Fr 11 · ${FRANKLIN}`, de: `Fr 11 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-robin', author: 'dickinson', origLang: 'en',
    original: L('I had a crimson Robin -', 'Who sang full many a day', 'But when the woods were painted -', 'He - too - did fly away -'),
    de: { text: L('Mein war ’ne rote Drossel -', 'Die sang so manchen Tag', 'Doch als der Wald sich färbte -', 'Sie - ebenfalls - nicht blieb -'), by: KUEBLER },
    source: { en: `Fr 12 · ${FRANKLIN}`, de: `Fr 12 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-alms', author: 'dickinson', origLang: 'en',
    original: L('As if I asked a common Alms,', 'And in my wondering hand', 'A Stranger pressed a Kingdom,', 'And I, bewildered, stand -'),
    de: { text: L('Als bät ich um Almosen nur,', 'Und in die Hand gäb mir', 'Ein Fremder gleich ein Königreich -', 'Entgeistert - steh ich hier -'), by: KUEBLER },
    source: { en: `Fr 14 · ${FRANKLIN}`, de: `Fr 14 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-crocus', author: 'dickinson', origLang: 'en',
    original: L('The feet of people walking home -', 'With gayer sandals go -', 'The Crocus, till she rises', 'The Vassal of the snow -'),
    de: { text: L('Wer heimgeht, dessen Füße stecken', 'In fröhlicherem Schuh -', 'Und bis der Krokus aufsteht', 'Ist er Vasall von Schnee -'), by: KUEBLER },
    source: { en: `Fr 16 · ${FRANKLIN}`, de: `Fr 16 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-clover', author: 'dickinson', origLang: 'en',
    original: L(
      'It’s all I have to bring today -', 'This, and my heart beside -', 'This, and my heart, and all the fields -', 'And all the meadows wide -',
      'Be sure you count - sh’d I forget', 'Some one the sum could tell -', 'This, and my heart, and all the Bees', 'Which in the Clover dwell.',
    ),
    de: {
      text: L(
        'Nicht mehr als dies biet ich heut an -', 'Dies, und mein Herz dazu -', 'Dies, und mein Herz, und alle Felder', 'Und Wiesen - zähle du',
        'Genau - damit - wenn ich’s vergesse', 'Noch Einer kennt die Summe -', 'Dies, und mein Herz, und alle Bienen', 'Die im Klee hier brummen.',
      ),
      by: KUEBLER,
    },
    source: { en: `Fr 17 · ${FRANKLIN}`, de: `Fr 17 · ${FRANKLIN}` },
    checked: KUEBLER_CHECK,
  },
  {
    id: 'd-prairie', author: 'dickinson', origLang: 'en',
    original: L('To make a prairie it takes a clover and one bee,', 'One clover, and a bee,', 'And revery.', 'The revery alone will do,', 'If bees are few.'),
    de: {
      text: L('Eine Wiese wird aus Klee und Bienen gemacht,', 'Einem Kleeblatt, einer Biene', 'und Träumerei.', 'Auch Träumerei allein genügt,', 'Wenn keine Biene fliegt.'),
      by: { en: 'German translation by Johannes Beilharz (2003)', de: 'Übersetzung: Johannes Beilharz (2003)' },
    },
    source: { en: 'Fr 1779 · text after The Complete Poems, ed. Thomas H. Johnson', de: 'Fr 1779 · Text nach The Complete Poems, hg. von Thomas H. Johnson' },
    checked: 'jbeilharz.de/dickinson/1776.html',
  },

  // ───────────────────────────── Fyodor Dostoevsky ─────────────────────────────
  {
    id: 'f-beauty', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Is it true, prince, that you once declared that ‘beauty would save the world’?', by: MARTIN },
    de: { text: 'Ist es wahr, Fürst, daß Sie einmal gesagt haben, die Welt werde durch die Schönheit erlöst werden?', by: ROEHL_IDIOT },
    source: { en: 'The Idiot (1869)', de: 'Der Idiot (1869)' },
    checked: 'Project Gutenberg #2638; Projekt Gutenberg-DE',
  },
  {
    id: 'f-compassion', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Compassion is the chief law of human existence.', by: MARTIN },
    de: { text: 'Das Mitleid ist das wichtigste und vielleicht das einzige Gesetz für die Existenz der ganzen Menschheit.', by: ROEHL_IDIOT },
    source: { en: 'The Idiot (1869)', de: 'Der Idiot (1869)' },
    checked: 'Project Gutenberg #2638; Projekt Gutenberg-DE',
  },
  {
    id: 'f-creation', author: 'dostoevsky', origLang: 'ru',
    en: {
      text: 'Love all God’s creation, the whole and every grain of sand in it. Love every leaf, every ray of God’s light. Love the animals, love the plants, love everything. If you love everything, you will perceive the divine mystery in things.',
      by: GARNETT,
    },
    de: {
      text: 'Liebet die ganze Schöpfung Gottes, das Weltall wie auch jedes Sandkörnchen! Liebet jedes Blättchen, jeden Lichtstrahl Gottes! Liebet die Tiere, liebet die Pflanzen, liebet jedes Ding! Wenn du jedes Ding liebst, wirst du das Geheimnis Gottes in den Dingen erfassen.',
      by: ROEHL_KARAMASOW,
    },
    source: { en: 'The Brothers Karamazov (1880), Father Zossima', de: 'Die Brüder Karamasow (1880), Starez Sossima' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-earth', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Love to throw yourself on the earth and kiss it. Kiss the earth and love it with an unceasing, consuming love. Love all men, love everything.', by: GARNETT },
    de: { text: 'Wirf dich gern auf die Erde nieder und küsse sie. Küsse die Erde und liebe sie unermüdlich und unersättlich! Liebe alle Menschen! Liebe alles, trachte nach dieser grenzenlos begeisterten Verzückung.', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Father Zossima', de: 'Die Brüder Karamasow (1880), Starez Sossima' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-hell', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Fathers and teachers, I ponder, ‘What is hell?’ I maintain that it is the suffering of being unable to love.', by: GARNETT },
    de: { text: 'Meine Väter und Lehrer! Ich überlege, was wohl die Hölle sein mag. Ich urteile darüber so: Sie ist der Schmerz darüber, daß man nicht mehr lieben kann.', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Father Zossima', de: 'Die Brüder Karamasow (1880), Starez Sossima' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-paradise', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Don’t cry, mother … life is paradise, and we are all in paradise, but we won’t see it, if we would, we should have heaven on earth the next day.', by: GARNETT },
    de: { text: 'Mama … weine nicht. Das Leben ist ein Paradies; wir sind alle im Paradies und wollen es nur nicht wahrhaben. Wenn wir es wahrhaben wollten, würde gleich morgen auf der ganzen Welt das Paradies anheben.', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Markel', de: 'Die Brüder Karamasow (1880), Markel' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-lie', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Above all, don’t lie to yourself. The man who lies to himself and listens to his own lie comes to such a pass that he cannot distinguish the truth within him, or around him, and so loses all respect for himself and for others.', by: GARNETT },
    de: { text: 'Vor allen Dingen: belügen Sie nicht sich selbst! Wer sich selbst belügt und an seine eigene Lüge glaubt, der kann zuletzt keine Wahrheit mehr unterscheiden, weder in sich noch um sich herum; er achtet schließlich weder sich selbst noch andere.', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Book II, ch. 2', de: 'Die Brüder Karamasow (1880), Zweites Buch, Kap. 2' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-leaves', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Though I may not believe in the order of the universe, yet I love the sticky little leaves as they open in spring. I love the blue sky …', by: GARNETT },
    de: { text: 'Wenn ich auch nicht an die Ordnung der Dinge glaube – teuer sind mir die klebrigen Blättchen, die sich im Frühling entfalten, teuer ist mir der blaue Himmel …', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Ivan', de: 'Die Brüder Karamasow (1880), Iwan' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-memory', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'People talk to you a great deal about your education, but some good, sacred memory, preserved from childhood, is perhaps the best education.', by: GARNETT },
    de: { text: 'Man erzählt Ihnen viel von Ihrer Erziehung, aber eine schöne, heilige Erinnerung, die man sich aus der Kindheit bewahrt hat, ist vielleicht die allerbeste Erziehung.', by: ROEHL_KARAMASOW },
    source: { en: 'The Brothers Karamazov (1880), Epilogue, Alyosha', de: 'Die Brüder Karamasow (1880), Epilog, Aljoscha' },
    checked: 'Project Gutenberg #28054; Projekt Gutenberg-DE',
  },
  {
    id: 'f-pain', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Pain and suffering are always inevitable for a large intelligence and a deep heart.', by: GARNETT },
    de: { text: 'Wo eine umfassende Erkenntnis und ein tief empfindendes Herz vorhanden sind, da bleiben auch Leid und Schmerz nicht aus.', by: ROEHL_SCHULD },
    source: { en: 'Crime and Punishment (1866)', de: 'Schuld und Sühne (1866)' },
    checked: 'Project Gutenberg #2554; Projekt Gutenberg-DE',
  },
  {
    id: 'f-used', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'Man grows used to everything, the scoundrel!', by: GARNETT },
    de: { text: 'Der Mensch ist eben ein Schuft und gewöhnt sich an alles!', by: ROEHL_SCHULD },
    source: { en: 'Crime and Punishment (1866)', de: 'Schuld und Sühne (1866)' },
    checked: 'Project Gutenberg #2554; Projekt Gutenberg-DE',
  },
  {
    id: 'f-whitenights', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'My God, a whole moment of happiness! Is that too little for the whole of a man’s life?', by: GARNETT },
    source: { en: 'White Nights (1848)', de: 'Weiße Nächte (1848)' },
    checked: 'Project Gutenberg #36034',
  },
  {
    id: 'f-conscious', author: 'dostoevsky', origLang: 'ru',
    en: { text: 'I swear, gentlemen, that to be too conscious is an illness—a real thorough-going illness.', by: GARNETT },
    source: { en: 'Notes from Underground (1864)', de: 'Aufzeichnungen aus dem Kellerloch (1864)' },
    checked: 'Project Gutenberg #600',
  },

  // ───────────────────────────── Hildegard von Bingen ─────────────────────────────
  {
    id: 'h-viriditas', author: 'hildegard', origLang: 'la',
    original: L('O nobilissima viriditas,', 'que radicas in sole', 'et que in candida', 'serenitate', 'luces in rota', 'quam nulla terrena excellentia', 'comprehendit'),
    en: { text: L('O noblest green viridity,', 'you’re rooted in the sun', 'and in the clear', 'bright calm', 'you shine within a wheel', 'no earthly excellence', 'can comprehend'), by: CAMPBELL },
    de: { text: L('Vornehmstes Grün,', 'das in der Sonne wurzelt', 'und in makellos heiterem Glanz', 'leuchtet im Kreise,', 'den keine irdische Erhabenheit', 'umfasst'), by: KRAUSS },
    source: symphonia('O nobilissima viriditas'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-dawn', author: 'hildegard', origLang: 'la',
    original: L('Tu rubes ut aurora et ardes', 'ut solis flamma.'),
    en: { text: L('As morning’s dawn you blush,', 'as sunny flame you burn.'), by: CAMPBELL },
    de: { text: L('Rötlich erglänzt du gleich dem Morgenlicht', 'und brennst gleich der Flamme der Sonne.'), by: KRAUSS },
    source: symphonia('O nobilissima viriditas'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-virga', author: 'hildegard', origLang: 'la',
    original: L('O viridissima virga,', 'ave, que in ventoso flabro sciscitationis', 'sanctorum prodisti.'),
    en: { text: L('O branch of freshest green,', 'O hail! Within the windy gusts of saints', 'upon a quest you swayed and sprouted forth.'), by: CAMPBELL },
    de: { text: L('O allergrünster Zweig, sei gegrüßt,', 'der du im windigen Wehen des Suchens', 'der Heiligen hervorgesprossen bist.'), by: KRAUSS },
    source: symphonia('O viridissima virga'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-blossom', author: 'hildegard', origLang: 'la',
    original: L('Cum venit tempus quod tu floruisti in ramis tuis,', 'ave, ave fuit tibi, quia calor solis in te sudavit', 'sicut odor balsami.'),
    en: { text: L('When it was time, you blossomed in your boughs—', '“Hail, hail!” you heard, for in you seeped the sunlight’s warmth', 'like balsam’s sweet perfume.'), by: CAMPBELL },
    de: { text: L('Als die Zeit gekommen war,', 'da du erblühtest in deinen Zweigen,', 'vielfacher Gruß galt dir,', 'weil die Sonnenglut in dir ausschwitzte', 'wie der Duft des Balsams.'), by: KRAUSS },
    source: symphonia('O viridissima virga'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-dew', author: 'hildegard', origLang: 'la',
    original: L('Unde celi dederunt rorem super gramen', 'et omnis terra leta facta est,', 'quoniam viscera ipsius frumentum', 'protulerunt et quoniam volucres celi nidos', 'in ipsa habuerunt.'),
    en: { text: L('Then rained the heavens dew upon the grass', 'and all the earth was cheered,', 'for from her womb she brought forth fruit', 'and for the birds up in the sky', 'have nests in her.'), by: CAMPBELL },
    de: { text: L('Dann spendeten die Himmel den Tau auf dem Grase,', 'und die ganze Erde wurde beglückt,', 'weil ihr eigener Schoß Korn hervorbrachte', 'und weil die Vögel des Himmels', 'Nester auf ihr bauten.'), by: KRAUSS },
    source: symphonia('O viridissima virga'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-karitas', author: 'hildegard', origLang: 'la',
    original: L('Karitas', 'habundat in omnia,', 'de imis excellentissima', 'super sidera', 'atque amantissima', 'in omnia,', 'quia summo regi osculum pacis', 'dedit.'),
    en: { text: L('Love', 'abounds in all,', 'from the depths exalted and excelling', 'over every star,', 'and most beloved', 'of all,', 'for to the highest King the kiss of peace', 'she gave.'), by: CAMPBELL },
    de: { text: L('Die Liebe strömt über in alles,', 'unendlich erhaben von den tiefsten Tiefen', 'bis über die Sterne hinaus:', 'unendlich liebend alles,', 'weil sie dem höchsten König den Friedenskuss', 'gegeben hat.'), by: KRAUSS },
    source: symphonia('Karitas habundat'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-spiritus', author: 'hildegard', origLang: 'la',
    original: L('Spiritus sanctus vivificans', 'vita movens omnia,', 'et radix est in omni creatura'),
    en: { text: L('The Holy Spirit: living and life-giving,', 'the life that’s all things moving,', 'the root in all created being'), by: CAMPBELL },
    de: { text: L('Der Heilige Geist ist Leben erzeugendes Leben,', 'alles bewegend', 'und Wurzel der gesamten Schöpfung'), by: KRAUSS },
    source: symphonia('Spiritus sanctus vivificans'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-ignis', author: 'hildegard', origLang: 'la',
    original: L('De te nubes fluunt, ether volat,', 'lapides humorem habent,', 'aque rivulos educunt,', 'et terra viriditatem sudat.'),
    en: { text: L('From you the clouds flow forth, the wind takes flight,', 'the stones their moisture hold,', 'the waters rivers spring,', 'and earth viridity exudes.'), by: CAMPBELL },
    de: { text: L('Du machst die Wolken dahinziehen,', 'die Lüfte fliegen, die Steine nässen,', 'die Quellen Rinnsale bilden', 'und die Erde das Grün ausschwitzen.'), by: KRAUSS },
    source: symphonia('O ignis Spiritus paracliti'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-frondens', author: 'hildegard', origLang: 'la',
    original: L('O frondens virga,', 'in tua nobilitate stans', 'sicut aurora procedit'),
    en: { text: L('O blooming branch,', 'you stand upright in your nobility,', 'as breaks the dawn on high'), by: CAMPBELL },
    de: { text: L('Grünender Zweig,', 'du stehst in deinem Adel', 'so, wie der Morgen anbricht'), by: hasler('O Jerusalem') },
    source: symphonia('O frondens virga'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-aer', author: 'hildegard', origLang: 'la',
    original: L('Aer enim volat', 'et cum omnibus creaturis officia sua exercet,', 'et firmamentum eum sustinet ac', 'aer in viribus istius pascitur.'),
    en: { text: L('For the air is fleet', 'to function with all creatures,', 'while the firmament sustains it,', 'the air fed by its energy.'), by: CAMPBELL },
    de: { text: L('Die Luft nämlich weht dahin,', 'und bei allen Geschöpfen', 'leistet sie ihren Dienst;', 'das Firmament aber hält die Luft', 'und nährt sie mit seinen Kräften.'), by: hasler('Voice of the Blood') },
    source: { en: 'Antiphon for St. Ursula, “Aer enim volat”', de: 'Antiphon für die hl. Ursula, „Aer enim volat“' },
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-rorem', author: 'hildegard', origLang: 'la',
    original: L('Deus enim rorem in illas misit,', 'de quo multiplex fama crevit,', 'ita quod omnes populi', 'ex hac honorabili fama', 'velut cibum gustabant.'),
    en: { text: L('For God rained dew upon them', 'to grow their widespread fame,', 'that all the peoples should sup', 'of its honor', 'as of food.'), by: CAMPBELL },
    de: { text: L('Gott sandte nämlich seinen Tau auf sie herab,', 'daraus erwuchs ein Ruhm,', 'gar weit verbreitet,', 'sodass die Völker alle', 'diesen hohen Ruhm wie Speise kosteten.'), by: hasler('Voice of the Blood') },
    source: { en: 'Antiphon for St. Ursula, “Deus enim rorem”', de: 'Antiphon für die hl. Ursula, „Deus enim rorem“' },
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-grass', author: 'hildegard', origLang: 'la',
    original: L('Viscera tua gaudium habuerunt', 'sicut gramen super quod ros cadit', 'cum ei viriditatem infundit, ut et in te factum est,', 'O mater omnis gaudii.'),
    en: { text: L('Your flesh rejoiced', 'just as a blade of grass on which the dew has fall’n,', 'viridity within it to infuse—just so it happened unto you,', 'O mother of all joy!'), by: CAMPBELL },
    de: { text: L('Dein Innerstes empfand Freude', 'wie das Gras, auf das der Tau fällt,', 'wenn er ihn mit Grünsein erfüllt,', 'wie es auch in dir geschah,', 'Mutter aller Freude!'), by: hasler('O Jerusalem') },
    source: symphonia('Ave generosa'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-digiti', author: 'hildegard', origLang: 'la',
    original: L('O viriditas digiti Dei,', 'in qua Deus constituit plantationem', 'que in excelso resplendent ut statuta columna'),
    en: { text: L('O fresh viridity of God’s creative finger,', 'in which God planted his green vineyard', 'that glistens in the heights, a lofty pillar'), by: CAMPBELL },
    de: { text: L('Grüne von Gottes Finger,', 'in welchem Gott eine Pflanzung errichtete,', 'die in der Höhe erstrahlt', 'wie eine aufgerichtete Säule.'), by: hasler('Saints') },
    source: symphonia('O viriditas digiti Dei'),
    checked: `${HS}; ${SEQ}`,
  },
  {
    id: 'h-sapientia', author: 'hildegard', origLang: 'la',
    original: L('O virtus Sapientie,', 'que circuiens circuisti,', 'comprehendendo omnia', 'in una via que habet vitam,', 'tres alas habens,', 'quarum una in altum volat', 'et altera de terra sudat', 'et tercia undique volat.'),
    en: { text: L('O Wisdom’s energy!', 'Whirling, you encircle', 'and everything embrace', 'in the single way of life.', 'Three wings you have:', 'one soars above into the heights,', 'one from the earth exudes,', 'and all about now flies the third.'), by: CAMPBELL },
    source: symphonia('O virtus Sapientie'),
    checked: HS,
  },
  {
    id: 'h-mirabilis', author: 'hildegard', origLang: 'la',
    original: L('Nam cum Deus inspexit faciem hominis', 'quem formavit,', 'omnia opera sua in eadem forma', 'hominis integra aspexit.'),
    en: { text: L('For when God looked upon the human face', 'that he had formed,', 'he gazed upon his ev’ry work,', 'reflected whole within that human form.'), by: CAMPBELL },
    source: symphonia('O quam mirabilis est'),
    checked: HS,
  },
  {
    id: 'h-fire', author: 'hildegard', origLang: 'la',
    original: 'Sed et ego ignea vita substantiæ divinitatis super pulchritudinem agrorum flammo, et in aquis luceo, atque in sole, luna et stellis ardeo.',
    en: {
      text: 'But I am also the fiery life of the essence of divinity; I flame above the beauty of the fields and I shine in the waters and I burn in the sun, the moon, and the stars.',
      by: { en: 'Translated by Nathaniel M. Campbell', de: 'Englische Übersetzung: Nathaniel M. Campbell' },
    },
    source: { en: 'Book of Divine Works (Liber divinorum operum) I.1', de: 'Buch der göttlichen Werke (Liber divinorum operum) I.1' },
    checked: `Latin: Migne, Patrologia Latina 197 (1882), via archive.org; English: ${HS}`,
  },

  // ───────────────────────────── Robert Schumann ─────────────────────────────
  {
    id: 'r-master', author: 'robert', origLang: 'de',
    original: 'Spiele immer, als hörte dir ein Meister zu.',
    en: { text: 'Play always as if in the presence of a master.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-learning', author: 'robert', origLang: 'de',
    original: 'Es ist des Lernens kein Ende.',
    en: { text: 'There is no end of learning.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-moral', author: 'robert', origLang: 'de',
    original: 'Die Gesetze der Moral sind auch die der Kunst.',
    en: { text: 'The laws of morals are those of art.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-oldnew', author: 'robert', origLang: 'de',
    original: 'Ehre das Alte hoch, bringe aber auch dem Neuen ein warmes Herz entgegen. Gegen dir unbekannte Namen hege kein Vorurtheil.',
    en: { text: 'Highly esteem the Old, but take also a warm interest in the New. Be not prejudiced against names unknown to you.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-folk', author: 'robert', origLang: 'de',
    original: 'Höre fleißig auf alle Volkslieder; sie sind eine Fundgrube der schönsten Melodien und öffnen dir den Blick in den Charakter der verschiedenen Nationen.',
    en: { text: 'Pay attention to national airs and songs of the people; they contain a vast assemblage of the finest melodies, and open to you a glimpse of the character of the different nations.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-iron', author: 'robert', origLang: 'de',
    original: 'Aus einem Pfund Eisen, das wenig Groschen kostet, lassen sich viele tausend Uhrfedern machen, deren Werth in die Hunderttausend geht. Das Pfund, das du von Gott erhalten, nütze es treulich.',
    en: { text: 'From a pound of iron, that costs little, a thousand watch-springs can be made, whose value becomes prodigious. The pound you have received from the Lord,—use it faithfully.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },
  {
    id: 'r-enthusiasm', author: 'robert', origLang: 'de',
    original: 'Ohne Enthusiasmus wird nichts Rechtes in der Kunst zu Wege gebracht.',
    en: { text: 'Without enthusiasm nothing great can be effected in art.', by: PIERSON },
    source: SCHUMANN_RULES,
    checked: SCHUMANN_CHECK,
  },

  // ───────────────────────────── Clara Schumann ─────────────────────────────
  {
    id: 'c-art', author: 'clara', origLang: 'de',
    original: 'Jetzt trachte ich auch darnach, so viel als möglich mit der Künstlerin die Hausfrau zu vereinigen. Das ist eine schwere Aufgabe! Meine Kunst lasse ich nicht liegen, ich müßte mir ewige Vorwürfe machen.',
    en: { text: 'Now I am endeavouring to combine the artist with the house-wife so far as possible. That is a difficult task! I will not let my art lie idle, I should reproach myself for ever.', by: HADOW },
    source: { en: 'Diary, 1840; Berthold Litzmann, Clara Schumann. Ein Künstlerleben, vol. 1 (1902), p. 364', de: 'Tagebuch, 1840; Berthold Litzmann, Clara Schumann. Ein Künstlerleben, Bd. 1 (1902), S. 364' },
    checked: 'German: Litzmann vol. 1 (1902), archive.org claraschumannein01litz, read through the Fraktur scan; English: Hadow (1913), archive.org claraschumannart01litz',
  },
  {
    id: 'c-compose', author: 'clara', origLang: 'de', originalUnverified: true,
    en: { text: 'I once thought that I possessed creative talent, but I have given up this idea; a woman must not desire to compose — not one has been able to do it, and why should I expect to?', by: HADOW },
    source: { en: 'Diary; Berthold Litzmann, Clara Schumann: An Artist’s Life (1913)', de: 'Tagebuch; Berthold Litzmann, Clara Schumann: An Artist’s Life (1913)' },
    checked: 'English: Hadow (1913), archive.org claraschumannart01litz. The German original could not be read in the available scan.',
  },

  // ───────────────────────────── Johannes Brahms ─────────────────────────────
  {
    id: 'br-work', author: 'brahms', origLang: 'en',
    original: 'There is no real creating without hard work. That which you would call invention, that is to say, a thought, an idea, is simply an inspiration from above, for which I am not responsible, which is no merit of mine. Yea, it is a present, a gift, which I ought even to despise until I have made it my own by right of hard work.',
    source: HENSCHEL,
    checked: HENSCHEL_CHECK,
  },
  {
    id: 'br-seed', author: 'brahms', origLang: 'en',
    original: 'And there need be no hurry about that, either. It is as with the seed-corn; it germinates unconsciously and in spite of ourselves.',
    source: HENSCHEL,
    checked: HENSCHEL_CHECK,
  },
  {
    id: 'br-paper', author: 'brahms', origLang: 'en',
    original: 'I say, where do you buy your music paper? First rate!',
    source: HENSCHEL,
    checked: HENSCHEL_CHECK,
  },
  {
    id: 'br-nobleman', author: 'brahms', origLang: 'en',
    original: 'My dear Henschel, let me warn you to be more cautious when speaking of a nobleman\'s compositions, for you can never know who did \'em!',
    source: HENSCHEL,
    checked: HENSCHEL_CHECK,
  },

  // ───────────────────────────── The Bible (KJV and Luther 1912) ─────────────────────────────
  {
    id: 'b-numbers-11-5', author: 'bible', origLang: 'he',
    en: { text: 'We remember the fish, which we did eat in Egypt freely; the cucumbers, and the melons, and the leeks, and the onions, and the garlick …', by: KJV },
    de: { text: 'Wir gedenken der Fische, die wir in Ägypten umsonst aßen, und der Kürbisse, der Melonen, des Lauchs, der Zwiebeln und des Knoblauchs.', by: LUTHER },
    source: { en: 'Numbers 11:5', de: '4. Mose 11,5' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-isaiah-28-27', author: 'bible', origLang: 'he',
    en: { text: 'For the fitches are not threshed with a threshing instrument, neither is a cart wheel turned about upon the cummin; but the fitches are beaten out with a staff, and the cummin with a rod.', by: KJV },
    de: { text: 'Denn man drischt die Wicken nicht mit Dreschwagen, so läßt man auch nicht das Wagenrad über den Kümmel gehen; sondern die Wicken schlägt man aus mit einem Stabe und den Kümmel mit einem Stecken.', by: LUTHER },
    source: { en: 'Isaiah 28:27', de: 'Jesaja 28,27' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-deut-24-21', author: 'bible', origLang: 'he',
    en: { text: 'When thou gatherest the grapes of thy vineyard, thou shalt not glean it afterward: it shall be for the stranger, for the fatherless, and for the widow.', by: KJV },
    de: { text: 'Wenn du deinen Weinberg gelesen hast, so sollst du nicht nachlesen; es soll des Fremdlings, des Waisen und der Witwe sein.', by: LUTHER },
    source: { en: 'Deuteronomy 24:21', de: '5. Mose 24,21' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-proverbs-27-18', author: 'bible', origLang: 'he',
    en: { text: 'Whoso keepeth the fig tree shall eat the fruit thereof: so he that waiteth on his master shall be honoured.', by: KJV },
    de: { text: 'Wer seinen Feigenbaum bewahrt, der ißt Früchte davon; und wer seinen Herrn bewahrt, wird geehrt.', by: LUTHER },
    source: { en: 'Proverbs 27:18', de: 'Sprüche 27,18' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-song-2-11', author: 'bible', origLang: 'he',
    en: { text: 'For, lo, the winter is past, the rain is over and gone; The flowers appear on the earth; the time of the singing of birds is come, and the voice of the turtle is heard in our land …', by: KJV },
    de: { text: 'Denn siehe, der Winter ist vergangen, der Regen ist weg und dahin; die Blumen sind hervorgekommen im Lande, der Lenz ist herbeigekommen, und die Turteltaube läßt sich hören in unserm Lande …', by: LUTHER },
    source: { en: 'Song of Solomon 2:11–12', de: 'Hohelied 2,11–12' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-job-38-22', author: 'bible', origLang: 'he',
    en: { text: 'Hast thou entered into the treasures of the snow? or hast thou seen the treasures of the hail …', by: KJV },
    de: { text: 'Bist du gewesen, da der Schnee her kommt, oder hast du gesehen, wo der Hagel her kommt …', by: LUTHER },
    source: { en: 'Job 38:22', de: 'Hiob 38,22' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-jeremiah-8-20', author: 'bible', origLang: 'he',
    en: { text: 'The harvest is past, the summer is ended, and we are not saved.', by: KJV },
    de: { text: 'Die Ernte ist vergangen, der Sommer ist dahin, und uns ist keine Hilfe gekommen.', by: LUTHER },
    source: { en: 'Jeremiah 8:20', de: 'Jeremia 8,20' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-eccl-11-4', author: 'bible', origLang: 'he',
    en: { text: 'He that observeth the wind shall not sow; and he that regardeth the clouds shall not reap.', by: KJV },
    de: { text: 'Wer auf den Wind achtet, der sät nicht; und wer auf die Wolken sieht, der erntet nicht.', by: LUTHER },
    source: { en: 'Ecclesiastes 11:4', de: 'Prediger 11,4' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-proverbs-15-17', author: 'bible', origLang: 'he',
    en: { text: 'Better is a dinner of herbs where love is, than a stalled ox and hatred therewith.', by: KJV },
    de: { text: 'Es ist besser ein Gericht Kraut mit Liebe, denn ein gemästeter Ochse mit Haß.', by: LUTHER },
    source: { en: 'Proverbs 15:17', de: 'Sprüche 15,17' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-micah-4-4', author: 'bible', origLang: 'he',
    en: { text: 'But they shall sit every man under his vine and under his fig tree; and none shall make them afraid: for the mouth of the Lord of hosts hath spoken it.', by: KJV },
    de: { text: 'Ein jeglicher wird unter seinem Weinstock und Feigenbaum wohnen ohne Scheu; denn der Mund des HERRN Zebaoth hat\'s geredet.', by: LUTHER },
    source: { en: 'Micah 4:4', de: 'Micha 4,4' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-habakkuk-3-17', author: 'bible', origLang: 'he',
    en: { text: 'Although the fig tree shall not blossom, neither shall fruit be in the vines; the labour of the olive shall fail, and the fields shall yield no meat; the flock shall be cut off from the fold, and there shall be no herd in the stalls: Yet I will rejoice in the Lord, I will joy in the God of my salvation.', by: KJV },
    de: { text: 'Denn der Feigenbaum wird nicht grünen, und wird kein Gewächs sein an den Weinstöcken; die Arbeit am Ölbaum ist vergeblich, und die Äcker bringen keine Nahrung; und Schafe werden aus den Hürden gerissen, und werden keine Rinder in den Ställen sein. Aber ich will mich freuen des HERRN und fröhlich sein in Gott, meinem Heil.', by: LUTHER },
    source: { en: 'Habakkuk 3:17–18', de: 'Habakuk 3,17–18' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-mark-4-28', author: 'bible', origLang: 'grc',
    en: { text: 'For the earth bringeth forth fruit of herself; first the blade, then the ear, after that the full corn in the ear.', by: KJV },
    de: { text: 'Denn die Erde bringt von selbst zum ersten das Gras, darnach die Ähren, darnach den vollen Weizen in den Ähren.', by: LUTHER },
    source: { en: 'Mark 4:28', de: 'Markus 4,28' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-genesis-8-22', author: 'bible', origLang: 'he',
    en: { text: 'While the earth remaineth, seedtime and harvest, and cold and heat, and summer and winter, and day and night shall not cease.', by: KJV },
    de: { text: 'Solange die Erde steht, soll nicht aufhören Saat und Ernte, Frost und Hitze, Sommer und Winter, Tag und Nacht.', by: LUTHER },
    source: { en: 'Genesis 8:22', de: '1. Mose 8,22' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-psalm-65-11', author: 'bible', origLang: 'he',
    en: { text: 'Thou crownest the year with thy goodness; and thy paths drop fatness.', by: KJV },
    de: { text: 'Du krönst das Jahr mit deinem Gut, und deine Fußtapfen triefen von Fett.', by: LUTHER },
    source: { en: 'Psalms 65:11', de: 'Psalm 65,12' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-james-5-7', author: 'bible', origLang: 'grc',
    en: { text: 'Be patient therefore, brethren, unto the coming of the Lord. Behold, the husbandman waiteth for the precious fruit of the earth, and hath long patience for it, until he receive the early and latter rain.', by: KJV },
    de: { text: 'So seid nun geduldig, liebe Brüder, bis auf die Zukunft des HERRN. Siehe, ein Ackermann wartet auf die köstliche Frucht der Erde und ist geduldig darüber, bis er empfange den Frühregen und den Spätregen.', by: LUTHER },
    source: { en: 'James 5:7', de: 'Jakobus 5,7' },
    checked: BIBLE_CHECK,
  },
  {
    id: 'b-proverbs-25-25', author: 'bible', origLang: 'he',
    en: { text: 'As cold waters to a thirsty soul, so is good news from a far country.', by: KJV },
    de: { text: 'Eine gute Botschaft aus fernen Landen ist wie kalt Wasser einer durstigen Seele.', by: LUTHER },
    source: { en: 'Proverbs 25:25', de: 'Sprüche 25,25' },
    checked: BIBLE_CHECK,
  },

  // ───────────────────────────── Axel ─────────────────────────────
  // (Jane's own lines were taken out at her request, 2026-10-17.)
  {
    id: 'a-jane', author: 'axel', origLang: 'en', personal: true,
    original: 'I love Jane more than Mommy.',
    source: { en: '', de: '' },
    checked: 'Axel himself',
  },

  // ───────────────────────────── Empress Elisabeth (Sisi) ─────────────────────────────
  {
    id: 's-swallow', author: 'sisi', origLang: 'de',
    original: L(
      'O Schwalbe, leih’ mir deine Flügel,', 'O nimm mich mit ins ferne Land.', 'Wie selig sprengt’ ich alle Zügel,', 'Wie wonnig jedes fesselnd’ Band!',
      'Und schwebt’ ich frei mit dir dort oben', 'Am ewig blauen Firmament,', 'Wie wollte ich begeistert loben', 'Den Gott, den man die Freiheit nennt.',
    ),
    source: HAMANN(143, ' (1853), opening the Winterlieder (1887)', ' (1853), Auftakt der Winterlieder (1887)'),
    checked: VOCELKA_CHECK,
  },
  {
    id: 's-alone', author: 'sisi', origLang: 'de',
    original: L('Lass’ mich allein, lass’ mich allein', 'Für mich ist’s jetzt das Beste;', 'Das Ganze kann’s doch nie mehr sein;', 'Zu wenig sind mir Reste.'),
    source: HAMANN(135),
    checked: VOCELKA_CHECK,
  },
  {
    id: 's-wiswamitra', author: 'sisi', origLang: 'de',
    original: L('Da weckt sie lautes Rasseln', 'Im Thal aus ihrer Ruh’;', 'Der König Wiswamitra', 'Kehrt heim von seiner Kuh.', 'O König Wiswamitra,', 'O welch’ ein Ochs bist du!'),
    source: HAMANN(116, ', after Heine', ', nach Heine'),
    checked: VOCELKA_CHECK,
  },
  {
    id: 's-heine', author: 'sisi', origLang: 'de',
    original: 'Heine ist von den meisten anderen Dichtern verschieden, weil er alle Scheinheiligkeit verachtet, er zeigt sich stets als der, welcher er ist, mit allen menschlichen Eigenschaften und allen menschlichen Fehlern.',
    source: {
      en: 'Diary; quoted in Joseph A. Kruse, Heinrich Heine. Leben und Werk in Daten und Bildern (Frankfurt 1983), p. 11',
      de: 'Tagebuch; zitiert nach Joseph A. Kruse, Heinrich Heine. Leben und Werk in Daten und Bildern (Frankfurt 1983), S. 11',
    },
    checked: 'de.wikiquote.org (verified section)',
  },
  {
    id: 's-circe', author: 'sisi', origLang: 'de',
    original: 'Sie möchten mich zu einer Circe machen … ich wünschte mir, ich wäre es. Dann würde ich auch viele Leute verwandeln, wie die Freunde des Odysseus.',
    source: CHRISTOMANOS,
    checked: CHRISTOMANOS_CHECK,
  },
  {
    id: 's-handwriting', author: 'sisi', origLang: 'de',
    original: 'Sie bewundern meine schlechte Schrift … Sie ist so wie ich, sie will sich nicht unterjochen lassen.',
    source: CHRISTOMANOS,
    checked: CHRISTOMANOS_CHECK,
  },
];

export const ROTATE_HOURS = 3;

export type Shown = {
  /** Text to show large. */
  main: string;
  mainLang: TextLang;
  /** Translator credit for `main`, if it is a translation. */
  credit?: string;
  /** A second text shown small (the original, or an English rendering of Latin). */
  extra?: string;
  extraLang?: TextLang;
  extraCredit?: string;
  /** Explains why the quote is not shown in the reader's language. */
  note?: 'noDe' | 'noDeEnglish' | 'noDeLatin' | 'noEn' | 'noOriginal';
};

/** Decide what to show for a reader language, using only real translations. */
export function present(q: Quote, lang: 'en' | 'de'): Shown {
  const showOriginalBelow = q.original && !['ru', 'he', 'grc'].includes(q.origLang);
  if (q.origLang === lang && q.original) return { main: q.original, mainLang: lang };
  const tr = q[lang];
  if (tr) {
    return {
      main: tr.text,
      mainLang: lang,
      credit: tr.by[lang],
      extra: showOriginalBelow ? q.original : undefined,
      extraLang: showOriginalBelow ? q.origLang : undefined,
    };
  }
  if (q.original) {
    // Latin with no German: show the Latin plus the published English rendering.
    if (q.origLang === 'la' && q.en) {
      return { main: q.original, mainLang: 'la', extra: q.en.text, extraLang: 'en', extraCredit: q.en.by[lang], note: 'noDeLatin' };
    }
    return { main: q.original, mainLang: q.origLang, note: q.personal ? undefined : lang === 'de' ? 'noDe' : 'noEn' };
  }
  // No German text we can show: fall back to the published English.
  return { main: q.en!.text, mainLang: 'en', credit: q.en!.by[lang], note: q.originalUnverified ? 'noOriginal' : 'noDeEnglish' };
}
