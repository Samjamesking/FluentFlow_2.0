import type { GrammarTopic } from '../types';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'parts-of-speech',
    title: 'Parts of Speech',
    subtitle: 'Understand the 8 building blocks that form every English sentence.',
    level: 'Beginner',
    estimatedMinutes: 12,
    overview:
      'Every English word plays a specific grammatical role in a sentence—naming people or things (nouns), replacing nouns (pronouns), showing action or state (verbs), describing nouns (adjectives), modifying verbs/adjectives (adverbs), linking words (prepositions & conjunctions), or expressing emotion (interjections).',
    rules: [
      {
        title: 'Adjectives describe nouns; Adverbs modify verbs, adjectives, or other adverbs',
        detail: 'Use adjectives after linking verbs like look, seem, feel, and adverbs for how an action is performed.',
        example: 'She is a fluent speaker (adjective). She speaks fluently (adverb).',
      },
      {
        title: 'Nouns vs Pronouns avoid clumsy repetition',
        detail: 'Match pronouns in number and role (subject pronouns: I, he, they vs object pronouns: me, him, them).',
        example: 'Riya and I presented the plan; the manager thanked her and me.',
      },
    ],
    commonMistakes: [
      { wrong: 'He drives very careful.', right: 'He drives very carefully.', note: 'Use an adverb (-ly) to modify the action verb "drives".' },
      { wrong: 'Me and Ankit joined the workshop.', right: 'Ankit and I joined the workshop.', note: 'Use subject pronoun "I" in the subject position.' },
    ],
    questions: [
      {
        id: 'pos-q1',
        question: 'Choose the correct word: "The team responded very ______ to the client feedback."',
        options: ['quick', 'quickly', 'quickness', 'quicker'],
        correct_index: 1,
        explanation: '"Quickly" is an adverb modifying the verb "responded".',
      },
      {
        id: 'pos-q2',
        question: 'Identify the part of speech of "although" in: "Although it rained, we practiced outside."',
        options: ['Preposition', 'Adverb', 'Conjunction', 'Interjection'],
        correct_index: 2,
        explanation: '"Although" is a subordinating conjunction connecting two clauses.',
      },
      {
        id: 'pos-q3',
        question: 'Which sentence uses the pronoun correctly?',
        options: [
          'Between you and I, the exam was tough.',
          'Between you and me, the exam was tough.',
          'Him and me completed the project.',
          'Her gave the presentation yesterday.',
        ],
        correct_index: 1,
        explanation: 'After a preposition ("between"), use object pronouns: "you and me".',
      },
      {
        id: 'pos-q4',
        question: 'Choose the right word: "Your explanation sounds ______."',
        options: ['clear', 'clearly', 'clarity', 'clearing'],
        correct_index: 0,
        explanation: 'Linking verbs like "sound", "seem", and "look" take an adjective ("clear").',
      },
      {
        id: 'pos-q5',
        question: 'In "She made a decisive choice", the word "decisive" is a(n):',
        options: ['Noun', 'Verb', 'Adjective', 'Adverb'],
        correct_index: 2,
        explanation: '"Decisive" modifies the noun "choice", making it an adjective.',
      },
    ],
  },
  {
    id: 'tenses',
    title: 'Tenses',
    subtitle: 'Express past, present, and future timelines accurately without hesitation.',
    level: 'Beginner',
    estimatedMinutes: 18,
    overview:
      'English tenses combine time (Present, Past, Future) with aspect (Simple, Continuous, Perfect, Perfect Continuous). Picking the right tense shows listeners whether an action is habitual, happening right now, completed, or still connected to the present.',
    rules: [
      {
        title: 'Simple Past vs Present Perfect',
        detail: 'Use Simple Past for finished actions with a past time marker (yesterday, in 2023). Use Present Perfect (have/has + V3) for life experiences or past actions affecting now.',
        example: 'I met him yesterday. / I have already submitted the assignment.',
      },
      {
        title: 'Past Continuous + Simple Past',
        detail: 'Use Past Continuous for the ongoing background action and Simple Past for the shorter interrupting event.',
        example: 'I was preparing my slides when the power went out.',
      },
    ],
    commonMistakes: [
      { wrong: 'I am go to college yesterday.', right: 'I went to college yesterday.', note: 'Completed past actions take Simple Past ("went"), never "am + base verb".' },
      { wrong: 'I am living in Kolkata since 2021.', right: 'I have been living in Kolkata since 2021.', note: 'Actions starting in the past and continuing now require Present Perfect Continuous.' },
    ],
    questions: [
      {
        id: 'ten-q1',
        question: 'Choose the correct option: "She ______ her presentation before the meeting started."',
        options: ['finishes', 'had finished', 'is finishing', 'will finish'],
        correct_index: 1,
        explanation: 'Past Perfect ("had finished") shows an action completed earlier than another past event.',
      },
      {
        id: 'ten-q2',
        question: 'Pick the correct sentence:',
        options: [
          'I have seen that movie last Sunday.',
          'I saw that movie last Sunday.',
          'I am see that movie last Sunday.',
          'I was saw that movie last Sunday.',
        ],
        correct_index: 1,
        explanation: 'Specific finished time ("last Sunday") requires Simple Past ("saw").',
      },
      {
        id: 'ten-q3',
        question: '"We ______ English with FluentFlow for three months now."',
        options: ['are practicing', 'have been practicing', 'practiced', 'will practiced'],
        correct_index: 1,
        explanation: 'An action that started 3 months ago and continues now uses "have been practicing".',
      },
      {
        id: 'ten-q4',
        question: 'Complete: "While I ______ to work, I listened to a podcast."',
        options: ['commute', 'was commuting', 'have commuted', 'am commute'],
        correct_index: 1,
        explanation: 'Ongoing background action in the past uses Past Continuous ("was commuting").',
      },
      {
        id: 'ten-q5',
        question: 'Which sentence expresses a scheduled future decision made right now?',
        options: [
          'Wait, I will help you carry those books.',
          'Wait, I helped you carry those books.',
          'Wait, I am help you carry those books.',
          'Wait, I have help you carry those books.',
        ],
        correct_index: 0,
        explanation: 'Spontaneous offers and instant decisions use "will + base verb".',
      },
    ],
  },
  {
    id: 'articles',
    title: 'Articles',
    subtitle: 'Master "a", "an", "the", and when to leave out articles completely.',
    level: 'Beginner',
    estimatedMinutes: 12,
    overview:
      'Articles clarify whether a noun is general/new to the listener ("a/an") or specific/shared knowledge ("the"). Knowing when to use zero article (before general plurals, meals, and most countries) makes speech sound immediately natural.',
    rules: [
      {
        title: 'Choose "a" or "an" by sound, not spelling',
        detail: 'Use "an" before vowel sounds (an hour, an MBA) and "a" before consonant sounds (a university, a one-day trip).',
        example: 'She waited an hour for a university bus.',
      },
      {
        title: 'Use "the" for specific or unique nouns',
        detail: 'Use "the" when something was mentioned earlier, is specific, or is one of a kind (the sun, the CEO, the book on my desk).',
        example: 'I bought a notebook. The notebook has dotted pages.',
      },
    ],
    commonMistakes: [
      { wrong: 'He is an university student.', right: 'He is a university student.', note: '"University" starts with a /juː/ ("y") consonant sound, so use "a".' },
      { wrong: 'The honesty is the best policy.', right: 'Honesty is the best policy.', note: 'Abstract uncountable nouns used in general do not take "the".' },
    ],
    questions: [
      {
        id: 'art-q1',
        question: 'Fill in the blank: "It took ______ hour to finish the interview."',
        options: ['a', 'an', 'the', 'no article'],
        correct_index: 1,
        explanation: 'The "h" in "hour" is silent, so it begins with a vowel sound -> "an hour".',
      },
      {
        id: 'art-q2',
        question: 'Choose correctly: "______ practice makes a speaker confident."',
        options: ['A', 'An', 'The', 'No article'],
        correct_index: 3,
        explanation: '"Practice" is an uncountable noun used in a general sense -> no article.',
      },
      {
        id: 'art-q3',
        question: '"Could you close ______ window next to your desk?"',
        options: ['a', 'an', 'the', 'no article'],
        correct_index: 2,
        explanation: 'Both speaker and listener know which specific window is meant -> "the".',
      },
      {
        id: 'art-q4',
        question: 'Pick the right option: "He completed ______ MBA from Kolkata."',
        options: ['a', 'an', 'the', 'no article'],
        correct_index: 1,
        explanation: '"MBA" is pronounced "em-bee-ay", starting with a vowel sound -> "an MBA".',
      },
      {
        id: 'art-q5',
        question: 'Which sentence is grammatically accurate?',
        options: [
          'She plays the piano beautifully.',
          'She plays a piano beautifully in general.',
          'She goes to the work at 9 AM.',
          'I love the dogs in general.',
        ],
        correct_index: 0,
        explanation: 'Musical instruments take "the" when talking about playing ability ("play the piano").',
      },
    ],
  },
  {
    id: 'prepositions',
    title: 'Prepositions',
    subtitle: 'Connect time, place, direction, and verb phrases cleanly.',
    level: 'Beginner',
    estimatedMinutes: 14,
    overview:
      'Prepositions (in, on, at, for, since, by, during, between, among) show relationships of time, space, and logic. Many verbs and adjectives also pair with fixed prepositions (interested in, good at, depend on).',
    rules: [
      {
        title: 'Time & Place Pyramid (At -> On -> In)',
        detail: '"At" marks exact points (at 5 PM, at the gate), "On" marks days/dates/surfaces (on Monday, on the table), and "In" marks months/years/enclosed areas (in May, in India).',
        example: 'The workshop starts at 10 AM on Friday in Room 204.',
      },
      {
        title: 'Since vs For',
        detail: 'Use "since" with a starting point (since 2022, since morning) and "for" with a duration (for two hours, for five years).',
        example: 'They have worked together for four years, since 2022.',
      },
    ],
    commonMistakes: [
      { wrong: 'Let’s discuss about the budget.', right: 'Let’s discuss the budget.', note: '"Discuss" does not take "about".' },
      { wrong: 'I am good in English.', right: 'I am good at English.', note: 'Use "good at" for skills and subjects.' },
    ],
    questions: [
      {
        id: 'prep-q1',
        question: '"Our onboarding call is scheduled ______ Monday ______ 11:00 AM."',
        options: ['in / on', 'on / at', 'at / in', 'on / in'],
        correct_index: 1,
        explanation: 'Use "on" for days of the week and "at" for exact clock times.',
      },
      {
        id: 'prep-q2',
        question: '"She has been practicing speaking ______ 45 minutes."',
        options: ['since', 'from', 'for', 'during'],
        correct_index: 2,
        explanation: 'Durations of time ("45 minutes") take "for".',
      },
      {
        id: 'prep-q3',
        question: 'Which sentence has NO preposition error?',
        options: [
          'We reached at the station early.',
          'Please reply to my email by Friday.',
          'He emphasized on the main point.',
          'She entered into the room quietly.',
        ],
        correct_index: 1,
        explanation: '"Reply to" and "by Friday" (deadline) are both accurate; reach/emphasize/enter do not need extra prepositions here.',
      },
      {
        id: 'prep-q4',
        question: '"The decision depends ______ the final test results."',
        options: ['in', 'of', 'on', 'at'],
        correct_index: 2,
        explanation: 'The verb "depend" always collocates with "on" (or "upon").',
      },
      {
        id: 'prep-q5',
        question: '"The certificate was shared ______ all twelve participants."',
        options: ['between', 'among', 'into', 'onto'],
        correct_index: 1,
        explanation: 'Use "among" when referring to three or more people/items collectively.',
      },
    ],
  },
  {
    id: 'active-and-passive-voice',
    title: 'Active and Passive Voice',
    subtitle: 'Shift focus smoothly between who performs an action and what receives it.',
    level: 'Intermediate',
    estimatedMinutes: 15,
    overview:
      'In Active Voice, the subject performs the action ("Priya wrote the report"). In Passive Voice, the receiver becomes the subject ("The report was written by Priya"). Active voice is clearer for everyday and business speech; Passive voice helps in formal processes or when the actor is unknown.',
    rules: [
      {
        title: 'Passive Formula: be + past participle (V3)',
        detail: 'Match the tense of "be" to the original active verb (writes -> is written, wrote -> was written, will send -> will be sent).',
        example: 'Active: The team launched the app. -> Passive: The app was launched by the team.',
      },
    ],
    commonMistakes: [
      { wrong: 'The email was send yesterday.', right: 'The email was sent yesterday.', note: 'Passive voice always requires the V3 past participle ("sent").' },
    ],
    questions: [
      {
        id: 'voi-q1',
        question: 'Convert to Passive Voice: "The mentor reviewed my essay."',
        options: [
          'My essay reviewed by the mentor.',
          'My essay was reviewed by the mentor.',
          'My essay is reviewed by the mentor.',
          'My essay has reviewed by the mentor.',
        ],
        correct_index: 1,
        explanation: 'Simple Past active ("reviewed") becomes "was/were + V3" ("was reviewed").',
      },
      {
        id: 'voi-q2',
        question: 'Convert to Active Voice: "A new course will be published by FluentFlow next week."',
        options: [
          'FluentFlow published a new course next week.',
          'FluentFlow will publish a new course next week.',
          'FluentFlow is publishing a new course next week.',
          'FluentFlow will be published a new course next week.',
        ],
        correct_index: 1,
        explanation: '"Will be published" converts back to future active "will publish".',
      },
      {
        id: 'voi-q3',
        question: 'Choose the correct passive form: "The slides ______ right now."',
        options: ['are preparing', 'are being prepared', 'were prepared', 'have preparing'],
        correct_index: 1,
        explanation: 'Present Continuous passive uses "am/is/are + being + V3".',
      },
      {
        id: 'voi-q4',
        question: 'Why might a writer prefer Passive Voice in "The bridge was built in 1943"?',
        options: [
          'Because the focus is on the bridge and year, not the individual builders.',
          'Because active voice is forbidden for buildings.',
          'Because "built" has no active form.',
          'Because past tense cannot use active voice.',
        ],
        correct_index: 0,
        explanation: 'Passive voice is ideal when the object/date matters more than the doer.',
      },
      {
        id: 'voi-q5',
        question: 'Fix the error: "The parcel has been deliver on time."',
        options: [
          'The parcel has been delivered on time.',
          'The parcel has delivering on time.',
          'The parcel was deliver on time.',
          'The parcel is deliver on time.',
        ],
        correct_index: 0,
        explanation: 'Use past participle "delivered" after "has been".',
      },
    ],
  },
  {
    id: 'direct-and-indirect-speech',
    title: 'Direct and Indirect Speech',
    subtitle: 'Report what someone said accurately with proper tense and pronoun shifts.',
    level: 'Intermediate',
    estimatedMinutes: 15,
    overview:
      'Direct speech quotes exact words inside quotation marks. Indirect (reported) speech summarizes what someone said without quotes—usually shifting pronouns, time words ("today" -> "that day"), and stepping tenses one notch back when the reporting verb is in the past.',
    rules: [
      {
        title: 'Tense Backshift Rule',
        detail: 'When the reporting verb is past ("He said"), present verbs usually step back: am/is -> was, will -> would, can -> could, Simple Past -> Past Perfect.',
        example: 'Direct: "I am ready." -> Indirect: She said that she was ready.',
      },
      {
        title: 'Reported Questions Use Statement Word Order',
        detail: 'Drop "do/does/did" and keep Subject before Verb—no question mark at the end.',
        example: 'Direct: "Where do you live?" -> Indirect: He asked me where I lived.',
      },
    ],
    commonMistakes: [
      { wrong: 'She asked me where did I go.', right: 'She asked me where I had gone.', note: 'Indirect questions use statement order (Subject + Verb), not question inversion.' },
      { wrong: 'He told that he was busy.', right: 'He said that he was busy. / He told me that he was busy.', note: '"Tell" requires a listener object ("told me"); "say" does not.' },
    ],
    questions: [
      {
        id: 'ind-q1',
        question: 'Report this: Rohan said, "I will call you tomorrow."',
        options: [
          'Rohan said that he will call me tomorrow.',
          'Rohan said that he would call me the next day.',
          'Rohan told that he would call me tomorrow.',
          'Rohan said that I would call him the next day.',
        ],
        correct_index: 1,
        explanation: '"will" shifts to "would", "I" -> "he", "you" -> "me", and "tomorrow" -> "the next day".',
      },
      {
        id: 'ind-q2',
        question: 'Choose the correct reported question: She asked, "Are you joining the workshop?"',
        options: [
          'She asked if was I joining the workshop.',
          'She asked if I was joining the workshop.',
          'She asked that I am joining the workshop.',
          'She asked whether am I joining the workshop.',
        ],
        correct_index: 1,
        explanation: 'Yes/No reported questions use "if/whether" + Subject + Verb.',
      },
      {
        id: 'ind-q3',
        question: 'Pick the accurate sentence:',
        options: [
          'The coach told that practice builds fluency.',
          'The coach said us that practice builds fluency.',
          'The coach told us that practice builds fluency.',
          'The coach asked us that practice builds fluency.',
        ],
        correct_index: 2,
        explanation: 'Use "told + object" ("told us"). General truths can stay in present tense.',
      },
      {
        id: 'ind-q4',
        question: 'Report the request: "Please send the notes," Meera said to me.',
        options: [
          'Meera requested me to send the notes.',
          'Meera requested me that send the notes.',
          'Meera said me to send the notes.',
          'Meera requested that I sending the notes.',
        ],
        correct_index: 0,
        explanation: 'Requests convert cleanly with "requested/asked + person + to + base verb".',
      },
      {
        id: 'ind-q5',
        question: 'Report: "Where does Ananya work?" he asked.',
        options: [
          'He asked where does Ananya work.',
          'He asked where Ananya worked.',
          'He asked where did Ananya work.',
          'He asked if Ananya works where.',
        ],
        correct_index: 1,
        explanation: 'Drop auxiliary "does" and shift "work" to past "worked" in statement order.',
      },
    ],
  },
  {
    id: 'subject-verb-agreement',
    title: 'Subject-Verb Agreement',
    subtitle: 'Ensure subjects and verbs always agree in number, even in long sentences.',
    level: 'Intermediate',
    estimatedMinutes: 14,
    overview:
      'Singular subjects take singular verbs; plural subjects take plural verbs. Trouble happens when extra phrases sit between the subject and verb, or when indefinite pronouns (each, everyone, neither) and paired subjects (either/or) appear.',
    rules: [
      {
        title: 'Ignore "of..." phrases when finding the true subject',
        detail: 'In "A bouquet of roses looks fresh", the head noun is "bouquet" (singular), not "roses".',
        example: 'One of my colleagues speaks four languages.',
      },
      {
        title: 'Either/Or and Neither/Nor match the closer subject',
        detail: 'Look at the noun immediately before the verb.',
        example: 'Neither the mentor nor the students were late.',
      },
    ],
    commonMistakes: [
      { wrong: 'Everyone in the room are excited.', right: 'Everyone in the room is excited.', note: 'Everyone, everybody, someone, and each are always grammatically singular.' },
      { wrong: 'The list of tasks are ready.', right: 'The list of tasks is ready.', note: 'The subject is "list" (singular).' },
    ],
    questions: [
      {
        id: 'sva-q1',
        question: '"Each of the lessons ______ a short practice prompt."',
        options: ['include', 'includes', 'are including', 'were include'],
        correct_index: 1,
        explanation: '"Each" is singular, so it requires the singular verb "includes".',
      },
      {
        id: 'sva-q2',
        question: '"Neither the slides nor the audio file ______ working."',
        options: ['is', 'are', 'were', 'have'],
        correct_index: 0,
        explanation: 'With "neither...nor", the verb agrees with the closer subject ("the audio file" -> singular "is").',
      },
      {
        id: 'sva-q3',
        question: '"The feedback from our recent learners ______ been encouraging."',
        options: ['have', 'has', 'are', 'were'],
        correct_index: 1,
        explanation: '"Feedback" is an uncountable singular noun, so use "has".',
      },
      {
        id: 'sva-q4',
        question: '"Ten kilometers ______ a long distance to walk before work."',
        options: ['are', 'were', 'is', 'have'],
        correct_index: 2,
        explanation: 'Measurements of distance, time, or money treated as a single unit take a singular verb ("is").',
      },
      {
        id: 'sva-q5',
        question: '"A number of candidates ______ waiting outside, while the number of seats ______ limited."',
        options: ['is / are', 'are / is', 'is / is', 'are / are'],
        correct_index: 1,
        explanation: '"A number of" (= several) takes plural "are"; "the number of" (= exact count) takes singular "is".',
      },
    ],
  },
  {
    id: 'sentence-formation',
    title: 'Sentence Formation',
    subtitle: 'Build clear simple, compound, and complex sentences without fragments or run-ons.',
    level: 'Intermediate',
    estimatedMinutes: 14,
    overview:
      'Strong speakers combine short direct sentences with compound sentences (using FANBOYS: for, and, nor, but, or, yet, so) and complex sentences (using because, although, when, which) so ideas flow with rhythm and clarity.',
    rules: [
      {
        title: 'Avoid comma splices and run-on sentences',
        detail: 'Do not join two complete sentences with only a comma. Use a period, a semicolon, or a comma + coordinating conjunction (and, but, so).',
        example: 'Incorrect: I practiced daily, my confidence grew. -> Correct: I practiced daily, so my confidence grew.',
      },
      {
        title: 'Maintain parallel structure in lists',
        detail: 'Keep items in a list in the same grammatical form.',
        example: 'She enjoys reading articles, listening to podcasts, and speaking in groups.',
      },
    ],
    commonMistakes: [
      { wrong: 'Because I was tired. I skipped practice.', right: 'Because I was tired, I skipped practice.', note: '"Because I was tired" is a dependent fragment and needs a main clause.' },
    ],
    questions: [
      {
        id: 'sf-q1',
        question: 'Which sentence is punctuated correctly without a comma splice?',
        options: [
          'The session ended early, we stayed to chat.',
          'The session ended early, so we stayed to chat.',
          'The session ended early so, we stayed to chat.',
          'Because the session ended early, so we stayed.',
        ],
        correct_index: 1,
        explanation: 'Two independent clauses join properly with a comma + coordinating conjunction ("so").',
      },
      {
        id: 'sf-q2',
        question: 'Choose the sentence with proper parallel structure:',
        options: [
          'My goals are fluency, confidence, and to speak clearly.',
          'My goals are speaking fluently, building confidence, and thinking in English.',
          'He likes swimming, cycling, and to hike.',
          'She wants to read faster and writing better.',
        ],
        correct_index: 1,
        explanation: 'All three items match in gerund (-ing) form.',
      },
      {
        id: 'sf-q3',
        question: 'Identify the sentence fragment:',
        options: [
          'Although she felt nervous before the talk.',
          'She felt nervous before the talk.',
          'Take a deep breath before speaking.',
          'The audience listened attentively.',
        ],
        correct_index: 0,
        explanation: 'Starting with "Although" creates a dependent clause that needs a main clause to be complete.',
      },
      {
        id: 'sf-q4',
        question: 'Select the best complex sentence:',
        options: [
          'Although he practiced for weeks, but he still reviewed his notes.',
          'Although he practiced for weeks, he still reviewed his notes.',
          'He practiced for weeks although, he reviewed his notes.',
          'Although practicing weeks, reviewed notes.',
        ],
        correct_index: 1,
        explanation: 'Never use both "although" and "but" for the same contrast.',
      },
      {
        id: 'sf-q5',
        question: 'Which word order is most natural in English?',
        options: [
          'Always I practice at 8 AM speaking.',
          'I always practice speaking at 8 AM.',
          'I practice at 8 AM speaking always.',
          'Speaking I always practice 8 AM at.',
        ],
        correct_index: 1,
        explanation: 'Frequency adverbs ("always") normally precede the main action verb.',
      },
    ],
  },
  {
    id: 'conditional-sentences',
    title: 'Conditional Sentences',
    subtitle: 'Talk confidently about real possibilities, hypothetical dreams, and past regrets.',
    level: 'Advanced',
    estimatedMinutes: 16,
    overview:
      'Conditionals ("if" sentences) express cause-and-effect across four main patterns: Zero (always true facts), First (real likely future), Second (imaginary present/future), and Third (imaginary past that cannot be changed).',
    rules: [
      {
        title: 'Four Conditional Patterns',
        detail: 'Zero: If + Present, Present. First: If + Present, will + V1. Second: If + Past, would + V1. Third: If + had + V3, would have + V3.',
        example: '1st: If you join today, you will get 14 days free. | 2nd: If I lived in London, I would visit museums weekly.',
      },
    ],
    commonMistakes: [
      { wrong: 'If I will have time tomorrow, I will call you.', right: 'If I have time tomorrow, I will call you.', note: 'Use Simple Present (not "will") inside the "if" clause.' },
      { wrong: 'If I would have known, I would have helped.', right: 'If I had known, I would have helped.', note: 'Third conditional "if" clauses use Past Perfect ("had known").' },
    ],
    questions: [
      {
        id: 'con-q1',
        question: 'First Conditional: "If you ______ consistent, your fluency ______ quickly."',
        options: ['will stay / improves', 'stay / will improve', 'stayed / will improve', 'stay / improved'],
        correct_index: 1,
        explanation: 'First conditional pairs Simple Present in the if-clause with "will + base verb".',
      },
      {
        id: 'con-q2',
        question: 'Second Conditional: "If I ______ more confident, I ______ host the college event."',
        options: ['am / would', 'were / would', 'had / will', 'was / will'],
        correct_index: 1,
        explanation: 'Second conditional uses "were" (or Simple Past) with "would + base verb" for hypothetical present.',
      },
      {
        id: 'con-q3',
        question: 'Third Conditional: "If she ______ earlier, she ______ missed the train."',
        options: [
          'left / wouldn’t have',
          'had left / wouldn’t have',
          'would leave / hadn’t',
          'has left / won’t have',
        ],
        correct_index: 1,
        explanation: 'Third conditional uses "if + had + V3, would/wouldn’t have + V3".',
      },
      {
        id: 'con-q4',
        question: 'Zero Conditional (scientific fact): "If water reaches 100°C, it ______."',
        options: ['boils', 'will boiled', 'would boil', 'had boiled'],
        correct_index: 0,
        explanation: 'General truths and scientific facts use Simple Present in both clauses.',
      },
      {
        id: 'con-q5',
        question: 'What does "Unless you practice, you won’t gain speed" mean?',
        options: [
          'If you practice, you won’t gain speed.',
          'If you do not practice, you won’t gain speed.',
          'Even if you practice, you won’t gain speed.',
          'Because you practiced, you gained speed.',
        ],
        correct_index: 1,
        explanation: '"Unless" means "if ... not".',
      },
    ],
  },
];
