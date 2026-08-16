// Bundled extract of MSMARCO-XI-format data (query + candidate passages,
// English and Hindi), used as the offline fallback when the live Hugging
// Face dataset cannot be fetched. Structure mirrors the official
// ai4bharat/MSMARCO-XI records: query, passages (English_passages +
// Translated_passages), is_selected, query_type.

export interface SamplePassage {
  en: string;
  hi: string;
  sel: boolean;
}

export interface SampleRow {
  enQ: string;
  hiQ: string;
  type: string;
  passages: SamplePassage[];
}

export const SAMPLE_ROWS: SampleRow[] = [
  {
    enQ: "Who built the Taj Mahal and where is it located?",
    hiQ: "ताजमहल किसने बनवाया और यह कहाँ स्थित है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Taj Mahal was commissioned by Mughal emperor Shah Jahan in 1632 and completed in 1653. It is located on the south bank of the Yamuna river in Agra, in the Indian state of Uttar Pradesh.",
        hi: "ताजमहल का निर्माण मुगल सम्राट शाहजहाँ ने 1632 में शुरू करवाया और यह 1653 में पूरा हुआ। यह उत्तर प्रदेश राज्य के आगरा शहर में यमुना नदी के दक्षिणी तट पर स्थित है।",
        sel: true,
      },
      {
        en: "The Taj Mahal was built as a mausoleum for Mumtaz Mahal, the favourite wife of Shah Jahan. It was declared a UNESCO World Heritage Site in 1983 and attracts millions of visitors every year.",
        hi: "ताजमहल शाहजहाँ की प्रिय पत्नी मुमताज महल की स्मृति में बनवाया गया एक मकबरा है। इसे 1983 में यूनेस्को विश्व धरोहर स्थल घोषित किया गया और हर वर्ष लाखों पर्यटक इसे देखने आते हैं।",
        sel: false,
      },
      {
        en: "The construction of the Taj Mahal involved more than twenty thousand artisans and craftsmen from across India and Central Asia. The chief architect was Ustad Ahmad Lahauri.",
        hi: "ताजमहल के निर्माण में भारत और मध्य एशिया से आए बीस हजार से अधिक कारीगरों और शिल्पकारों ने काम किया। इसके मुख्य वास्तुकार उस्ताद अहमद लाहौरी थे।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What material is the Taj Mahal made of?",
    hiQ: "ताजमहल किस सामग्री से बना है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The main structure of the Taj Mahal is built of white Makrana marble brought from Rajasthan. Semi-precious stones such as jade, turquoise and lapis lazuli are inlaid into the marble using the pietra dura technique.",
        hi: "ताजमहल की मुख्य संरचना राजस्थान से लाए गए सफेद मकराना संगमरमर से बनी है। जेड, फिरोजा और लैपिस लाजुली जैसे बहुमूल्य पत्थरों को पिट्रा ड्यूरा तकनीक से संगमरमर में जड़ा गया है।",
        sel: true,
      },
      {
        en: "Makrana is a town in the Nagaur district of Rajasthan known for its high-quality white marble quarries. The same marble was used for the Victoria Memorial in Kolkata.",
        hi: "मकराना राजस्थान के नागौर जिले का एक कस्बा है जो अपनी उच्च गुणवत्ता वाली सफेद संगमरमर की खदानों के लिए प्रसिद्ध है। इसी संगमरमर का उपयोग कोलकाता के विक्टोरिया मेमोरियल में भी किया गया था।",
        sel: false,
      },
      {
        en: "Because marble is affected by air pollution, conservation teams periodically apply a special clay pack to the Taj Mahal to clean and restore the brightness of the white stone.",
        hi: "चूँकि संगमरमर वायु प्रदूषण से प्रभावित होता है, संरक्षण दल समय-समय पर ताजमहल पर विशेष मिट्टी का लेप लगाते हैं ताकि सफेद पत्थर की चमक साफ होकर बहाल रहे।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When did India gain independence and from whom?",
    hiQ: "भारत को स्वतंत्रता कब और किससे मिली?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "India gained independence from British rule on 15 August 1947. The Indian Independence Act of 1947 divided British India into the two dominions of India and Pakistan, and Jawaharlal Nehru became the first Prime Minister of independent India.",
        hi: "भारत को 15 अगस्त 1947 को ब्रिटिश शासन से स्वतंत्रता मिली। 1947 के भारतीय स्वतंत्रता अधिनियम ने ब्रिटिश भारत को भारत और पाकिस्तान दो अधिराज्यों में बाँट दिया और जवाहरलाल नेहरू स्वतंत्र भारत के पहले प्रधानमंत्री बने।",
        sel: true,
      },
      {
        en: "The Indian independence movement spanned decades and included campaigns such as the Non-Cooperation Movement, the Civil Disobedience Movement and the Quit India Movement of 1942.",
        hi: "भारतीय स्वतंत्रता आंदोलन दशकों तक चला और इसमें असहयोग आंदोलन, सविनय अवज्ञा आंदोलन तथा 1942 का भारत छोड़ो आंदोलन जैसे अभियान शामिल थे।",
        sel: false,
      },
      {
        en: "The Revolt of 1857, also called the First War of Independence, was an early large-scale uprising against the East India Company's rule in India.",
        hi: "1857 का विद्रोह, जिसे प्रथम स्वतंत्रता संग्राम भी कहा जाता है, भारत में ईस्ट इंडिया कंपनी के शासन के खिलाफ एक प्रारंभिक बड़े पैमाने का विद्रोह था।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who was Mahatma Gandhi?",
    hiQ: "महात्मा गांधी कौन थे?",
    type: "PERSON",
    passages: [
      {
        en: "Mohandas Karamchand Gandhi, known as Mahatma Gandhi, was born in 1869 in Porbandar, Gujarat. He led India's freedom movement with the principles of truth and non-violence, and is honoured as the Father of the Nation.",
        hi: "मोहनदास करमचंद गांधी, जिन्हें महात्मा गांधी के नाम से जाना जाता है, का जन्म 1869 में गुजरात के पोरबंदर में हुआ था। उन्होंने सत्य और अहिंसा के सिद्धांतों पर भारत के स्वतंत्रता आंदोलन का नेतृत्व किया और उन्हें राष्ट्रपिता के रूप में सम्मानित किया जाता है।",
        sel: true,
      },
      {
        en: "In 1930 Gandhi led the Salt March, a 240-mile protest walk from Sabarmati Ashram to the coastal village of Dandi to break the British salt monopoly.",
        hi: "1930 में गांधी ने नमक सत्याग्रह का नेतृत्व किया, जिसमें उन्होंने साबरमती आश्रम से तटीय गाँव दांडी तक 240 मील की पैदल यात्रा कर ब्रिटिश नमक एकाधिकार को तोड़ा।",
        sel: false,
      },
      {
        en: "Gandhi first applied his method of non-violent protest in South Africa, where he lived for over twenty years fighting racial discrimination against the Indian community.",
        hi: "गांधी ने अपनी अहिंसक विरोध की पद्धति सबसे पहले दक्षिण अफ्रीका में अपनाई, जहाँ उन्होंने बीस वर्षों से अधिक समय तक भारतीय समुदाय के खिलाफ नस्लीय भेदभाव के विरुद्ध संघर्ष किया।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is Diwali and why is it celebrated?",
    hiQ: "दिवाली क्या है और इसे क्यों मनाया जाता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Diwali, also called Deepavali, is the Hindu festival of lights celebrated over five days. Families light diyas and oil lamps, decorate homes with rangoli and worship Goddess Lakshmi, the deity of wealth.",
        hi: "दिवाली, जिसे दीपावली भी कहा जाता है, पाँच दिनों तक मनाया जाने वाला प्रकाश का हिंदू त्योहार है। परिवार दीये जलाते हैं, घरों को रंगोली से सजाते हैं और धन की देवी माता लक्ष्मी की पूजा करते हैं।",
        sel: true,
      },
      {
        en: "Diwali marks the return of Lord Rama to Ayodhya after fourteen years of exile and his victory over the demon king Ravana, according to the epic Ramayana.",
        hi: "रामायण महाकाव्य के अनुसार दिवाली भगवान राम के चौदह वर्ष के वनवास के बाद अयोध्या लौटने और राक्षस राजा रावण पर उनकी विजय का प्रतीक है।",
        sel: false,
      },
      {
        en: "The five days of Diwali are Dhanteras, Naraka Chaturdashi, Lakshmi Puja, Govardhan Puja and Bhai Dooj. The festival usually falls between mid-October and mid-November.",
        hi: "दिवाली के पाँच दिन धनतेरस, नरक चतुर्दशी, लक्ष्मी पूजा, गोवर्धन पूजा और भाई दूज हैं। यह त्योहार आमतौर पर अक्टूबर के मध्य से नवंबर के मध्य के बीच आता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Why is Holi celebrated in India?",
    hiQ: "भारत में होली क्यों मनाई जाती है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Holi is the festival of colours celebrated in spring, on the full moon day of the Hindu month of Phalguna. It marks the victory of good over evil and the arrival of spring after winter.",
        hi: "होली रंगों का त्योहार है जो वसंत ऋतु में हिंदू माह फाल्गुन की पूर्णिमा के दिन मनाया जाता है। यह बुराई पर अच्छाई की विजय और सर्दी के बाद वसंत के आगमन का प्रतीक है।",
        sel: true,
      },
      {
        en: "On the eve of Holi, bonfires are lit for Holika Dahan, recalling the story of Prahlad, whose devotion protected him from the fire while the demoness Holika was burned.",
        hi: "होली की पूर्व संध्या पर होलिका दहन के लिए अलाव जलाए जाते हैं, जो प्रह्लाद की कथा की याद दिलाते हैं, जिनकी भक्ति ने उन्हें आग से बचाया जबकि राक्षसी होलिका जल गई।",
        sel: false,
      },
      {
        en: "People celebrate Holi by smearing gulal, throwing coloured water and visiting friends and relatives. Sweets like gujiya are prepared and shared during the festival.",
        hi: "लोग होली पर गुलाल लगाकर, रंगीन पानी फेंककर और मित्रों-रिश्तेदारों से मिलकर त्योहार मनाते हैं। इस अवसर पर गुझिया जैसी मिठाइयाँ बनाई और बाँटी जाती हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where are the Himalayas located and what is the highest peak?",
    hiQ: "हिमालय कहाँ स्थित है और इसकी सबसे ऊँची चोटी कौन सी है?",
    type: "LOCATION",
    passages: [
      {
        en: "The Himalayas are a mountain range in Asia that stretches about 2,400 kilometres across India, Nepal, China, Bhutan and Pakistan. Mount Everest, the highest peak in the world, rises to 8,848.86 metres above sea level.",
        hi: "हिमालय एशिया की एक पर्वत श्रृंखला है जो भारत, नेपाल, चीन, भूटान और पाकिस्तान में लगभग 2,400 किलोमीटर तक फैली है। दुनिया की सबसे ऊँची चोटी माउंट एवरेस्ट समुद्र तल से 8,848.86 मीटर ऊँची है।",
        sel: true,
      },
      {
        en: "The glaciers of the Himalayas feed major rivers such as the Ganga, the Indus and the Brahmaputra, which supply water to hundreds of millions of people.",
        hi: "हिमालय के ग्लेशियर गंगा, सिंधु और ब्रह्मपुत्र जैसी प्रमुख नदियों को जल प्रदान करते हैं, जो करोड़ों लोगों को पानी उपलब्ध कराती हैं।",
        sel: false,
      },
      {
        en: "Kangchenjunga, at 8,586 metres, is the third-highest mountain in the world and the highest peak entirely within India, located on the border between Sikkim and Nepal.",
        hi: "8,586 मीटर ऊँचा कंचनजंघा दुनिया का तीसरा सबसे ऊँचा पर्वत है और पूरी तरह भारत में स्थित सबसे ऊँची चोटी है, जो सिक्किम और नेपाल की सीमा पर स्थित है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Which glacier does the river Ganga originate from?",
    hiQ: "गंगा नदी किस ग्लेशियर से निकलती है?",
    type: "LOCATION",
    passages: [
      {
        en: "The Ganga originates from the Gangotri glacier in the Himalayas, in the Uttarkashi district of Uttarakhand. The river flows about 2,525 kilometres before emptying into the Bay of Bengal.",
        hi: "गंगा का उद्गम हिमालय में उत्तराखंड के उत्तरकाशी जिले में स्थित गंगोत्री ग्लेशियर से होता है। यह नदी बंगाल की खाड़ी में गिरने से पहले लगभग 2,525 किलोमीटर बहती है।",
        sel: true,
      },
      {
        en: "The source of the Ganga is called Gaumukh, which means cow's mouth, because the mouth of the glacier resembles a cow's mouth. It lies at an altitude of about 4,000 metres.",
        hi: "गंगा के उद्गम स्थल को गौमुख कहा जाता है क्योंकि ग्लेशियर का मुख गाय के मुँह जैसा दिखता है। यह लगभग 4,000 मीटर की ऊँचाई पर स्थित है।",
        sel: false,
      },
      {
        en: "The Ganga basin covers about 26 percent of India's landmass and supports cities such as Haridwar, Kanpur, Prayagraj and Varanasi along its course.",
        hi: "गंगा का बेसिन भारत के लगभग 26 प्रतिशत भू-भाग को कवर करता है और इसके किनारे हरिद्वार, कानपुर, प्रयागराज और वाराणसी जैसे शहर बसे हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What causes the Indian monsoon?",
    hiQ: "भारतीय मानसून किस कारण से आता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Indian monsoon is caused by the seasonal reversal of winds. In summer, the land heats up faster than the ocean, creating low pressure that draws moisture-laden winds from the Indian Ocean towards the subcontinent, bringing rain from June to September.",
        hi: "भारतीय मानसून हवाओं के मौसमी उलटाव के कारण आता है। गर्मियों में धरती समुद्र की तुलना में जल्दी गर्म होती है, जिससे कम दबाव बनता है और हिंद महासागर से नमी लेकर आने वाली हवाएँ उपमहाद्वीप की ओर आकर्षित होती हैं, जिससे जून से सितंबर तक वर्षा होती है।",
        sel: true,
      },
      {
        en: "Mawsynram, a village in Meghalaya, is considered one of the wettest places on Earth and receives an enormous amount of rainfall during the monsoon months.",
        hi: "मेघालय का गाँव मावसिनराम पृथ्वी के सबसे अधिक वर्षा वाले स्थानों में से एक माना जाता है और मानसून के महीनों में यहाँ भारी वर्षा होती है।",
        sel: false,
      },
      {
        en: "Indian agriculture depends heavily on the monsoon, as most Kharif crops such as rice, cotton and soybean are sown with the arrival of the June rains.",
        hi: "भारतीय कृषि मानसून पर बहुत अधिक निर्भर करती है, क्योंकि धान, कपास और सोयाबीन जैसी अधिकांश खरीफ फसलें जून की वर्षा के आगमन के साथ बोई जाती हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How many players are there in a cricket team?",
    hiQ: "क्रिकेट टीम में कितने खिलाड़ी होते हैं?",
    type: "NUMERIC",
    passages: [
      {
        en: "A cricket team has eleven players on the field, including batsmen, bowlers, a wicketkeeper and all-rounders. The team is captained by one of the eleven players.",
        hi: "क्रिकेट टीम में मैदान पर ग्यारह खिलाड़ी होते हैं, जिनमें बल्लेबाज, गेंदबाज, एक विकेटकीपर और हरफनमौला खिलाड़ी शामिल होते हैं। टीम की कप्तानी ग्यारह खिलाड़ियों में से कोई एक करता है।",
        sel: true,
      },
      {
        en: "Cricket is played in different formats: Test matches that last up to five days, One Day Internationals of fifty overs per side and T20 matches of twenty overs per side.",
        hi: "क्रिकेट विभिन्न प्रारूपों में खेला जाता है: पाँच दिनों तक चलने वाले टेस्ट मैच, प्रति टीम पचास ओवर के एकदिवसीय मैच और प्रति टीम बीस ओवर के टी-20 मैच।",
        sel: false,
      },
      {
        en: "India won its first Cricket World Cup in 1983 under the captaincy of Kapil Dev, defeating the West Indies in the final at Lord's.",
        hi: "भारत ने अपना पहला क्रिकेट विश्व कप 1983 में कपिल देव की कप्तानी में जीता था, जिसमें उसने लॉर्ड्स के फाइनल में वेस्टइंडीज को हराया था।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When did the Indian Premier League start and who organizes it?",
    hiQ: "इंडियन प्रीमियर लीग कब शुरू हुई और इसका आयोजन कौन करता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Indian Premier League (IPL) is a franchise-based Twenty20 cricket league that began in 2008. It is organised by the Board of Control for Cricket in India (BCCI).",
        hi: "इंडियन प्रीमियर लीग (आईपीएल) एक फ्रेंचाइजी-आधारित ट्वेंटी-20 क्रिकेट लीग है जो 2008 में शुरू हुई। इसका आयोजन भारतीय क्रिकेट कंट्रोल बोर्ड (बीसीसीआई) करता है।",
        sel: true,
      },
      {
        en: "Players are assigned to IPL teams through an annual auction where franchises bid for both Indian and overseas cricketers.",
        hi: "आईपीएल टीमों में खिलाड़ियों का चयन वार्षिक नीलामी के माध्यम से होता है, जिसमें फ्रेंचाइजियाँ भारतीय और विदेशी दोनों क्रिकेटरों के लिए बोली लगाती हैं।",
        sel: false,
      },
      {
        en: "Mumbai Indians and Chennai Super Kings are the most successful IPL franchises, having won five titles each as of 2023.",
        hi: "मुंबई इंडियंस और चेन्नई सुपर किंग्स आईपीएल की सबसे सफल फ्रेंचाइजियाँ हैं, जिन्होंने 2023 तक पाँच-पाँच खिताब जीते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is photosynthesis?",
    hiQ: "प्रकाश संश्लेषण क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Photosynthesis is the process by which green plants use sunlight, water and carbon dioxide to make glucose, a type of sugar, and release oxygen. It takes place in the chloroplasts of plant cells using the green pigment chlorophyll.",
        hi: "प्रकाश संश्लेषण वह प्रक्रिया है जिसमें हरे पौधे सूर्य के प्रकाश, पानी और कार्बन डाइऑक्साइड का उपयोग करके ग्लूकोज नामक शर्करा बनाते हैं और ऑक्सीजन छोड़ते हैं। यह क्रिया पौधों की कोशिकाओं के क्लोरोप्लास्ट में हरे वर्णक क्लोरोफिल की मदद से होती है।",
        sel: true,
      },
      {
        en: "The overall equation of photosynthesis is six molecules of carbon dioxide plus six molecules of water producing glucose and six molecules of oxygen, using light energy.",
        hi: "प्रकाश संश्लेषण का समग्र समीकरण यह है कि छह अणु कार्बन डाइऑक्साइड और छह अणु पानी से, प्रकाश ऊर्जा का उपयोग करके, ग्लूकोज और छह अणु ऑक्सीजन बनते हैं।",
        sel: false,
      },
      {
        en: "Nearly half of the oxygen in Earth's atmosphere is produced by photosynthesis in the oceans, carried out by phytoplankton and marine algae.",
        hi: "पृथ्वी के वायुमंडल की लगभग आधी ऑक्सीजन महासागरों में फाइटोप्लांकटन और समुद्री शैवाल द्वारा किए जाने वाले प्रकाश संश्लेषण से बनती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Describe the water cycle.",
    hiQ: "जल चक्र का वर्णन कीजिए।",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The water cycle is the continuous movement of water on, above and below the surface of the Earth. It has four main stages: evaporation, condensation, precipitation and collection, driven by the energy of the sun.",
        hi: "जल चक्र पृथ्वी की सतह पर, उसके ऊपर और नीचे जल की निरंतर गति है। इसके चार मुख्य चरण हैं: वाष्पीकरण, संघनन, वर्षा और संग्रहण, और यह सूर्य की ऊर्जा से संचालित होता है।",
        sel: true,
      },
      {
        en: "Evaporation turns liquid water from oceans, lakes and rivers into water vapour. Plants also release water vapour through transpiration from their leaves.",
        hi: "वाष्पीकरण से महासागरों, झीलों और नदियों का तरल जल जलवाष्प में बदल जाता है। पौधे भी अपनी पत्तियों से वाष्पोत्सर्जन द्वारा जलवाष्प छोड़ते हैं।",
        sel: false,
      },
      {
        en: "When water vapour rises and cools, it condenses into tiny droplets that form clouds. When the droplets grow heavy enough, they fall to the ground as rain, snow or hail.",
        hi: "जब जलवाष्प ऊपर उठकर ठंडी होती है, तो यह संघनित होकर छोटी-छोटी बूंदों में बदल जाती है जिनसे बादल बनते हैं। जब बूंदें काफी भारी हो जाती हैं, तो वे वर्षा, हिम या ओले के रूप में धरती पर गिरती हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is COVID-19 and what are its symptoms?",
    hiQ: "कोविड-19 क्या है और इसके लक्षण क्या हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "COVID-19 is an infectious disease caused by the SARS-CoV-2 coronavirus. It was first identified in Wuhan, China in December 2019 and the World Health Organization declared it a pandemic on 11 March 2020.",
        hi: "कोविड-19 सार्स-कोव-2 कोरोनावायरस से होने वाला एक संक्रामक रोग है। इसकी पहचान सबसे पहले दिसंबर 2019 में चीन के वुहान शहर में हुई और विश्व स्वास्थ्य संगठन ने 11 मार्च 2020 को इसे महामारी घोषित किया।",
        sel: true,
      },
      {
        en: "Common symptoms of COVID-19 include fever, dry cough, tiredness, sore throat and loss of taste or smell. The virus spreads mainly through respiratory droplets.",
        hi: "कोविड-19 के सामान्य लक्षणों में बुखार, सूखी खाँसी, थकान, गले में खराश और स्वाद या गंध का पता न चलना शामिल है। यह वायरस मुख्य रूप से साँस की बूंदों से फैलता है।",
        sel: false,
      },
      {
        en: "India began a nationwide lockdown in March 2020 to slow the spread of the virus, and vaccination campaigns using Covishield and Covaxin started in January 2021.",
        hi: "वायरस के प्रसार को रोकने के लिए भारत ने मार्च 2020 में राष्ट्रव्यापी लॉकडाउन शुरू किया और जनवरी 2021 में कोविशील्ड और कोवैक्सीन से टीकाकरण अभियान शुरू हुआ।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When did the Constitution of India come into effect?",
    hiQ: "भारत का संविधान कब लागू हुआ?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Constitution of India came into effect on 26 January 1950. It was drafted over two years, eleven months and eighteen days by the Constituent Assembly, whose drafting committee was chaired by Dr B. R. Ambedkar.",
        hi: "भारत का संविधान 26 जनवरी 1950 को लागू हुआ। इसे संविधान सभा ने दो वर्ष, ग्यारह महीने और अठारह दिनों में तैयार किया, जिसकी प्रारूप समिति की अध्यक्षता डॉ. बी. आर. अंबेडकर ने की।",
        sel: true,
      },
      {
        en: "The Constitution of India is the longest written constitution of any sovereign country in the world, and it guarantees fundamental rights to all citizens.",
        hi: "भारत का संविधान दुनिया के किसी भी संप्रभु देश का सबसे लंबा लिखित संविधान है, और यह सभी नागरिकों को मौलिक अधिकारों की गारंटी देता है।",
        sel: false,
      },
      {
        en: "The Preamble of the Constitution declares India a sovereign, socialist, secular, democratic republic that secures justice, liberty, equality and fraternity for its citizens.",
        hi: "संविधान की प्रस्तावना भारत को एक संप्रभु, समाजवादी, धर्मनिरपेक्ष, लोकतांत्रिक गणराज्य घोषित करती है, जो अपने नागरिकों के लिए न्याय, स्वतंत्रता, समानता और बंधुत्व सुनिश्चित करता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Why is Republic Day celebrated in India?",
    hiQ: "भारत में गणतंत्र दिवस क्यों मनाया जाता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Republic Day is celebrated in India on 26 January every year to commemorate the day the Constitution of India came into effect in 1950. A grand parade is held in New Delhi along Kartavya Path, with the President as the chief guest of honour.",
        hi: "भारत में गणतंत्र दिवस हर वर्ष 26 जनवरी को मनाया जाता है, जो 1950 में संविधान लागू होने के दिन की याद दिलाता है। नई दिल्ली में कर्तव्य पथ पर भव्य परेड होती है, जिसमें राष्ट्रपति सम्मानित अतिथि होते हैं।",
        sel: true,
      },
      {
        en: "The date 26 January was chosen because on that day in 1930 the Indian National Congress had declared Purna Swaraj, complete independence from British rule.",
        hi: "26 जनवरी की तारीख इसलिए चुनी गई क्योंकि 1930 में इसी दिन भारतीय राष्ट्रीय कांग्रेस ने ब्रिटिश शासन से पूर्ण स्वराज की घोषणा की थी।",
        sel: false,
      },
      {
        en: "The Republic Day celebrations end on 29 January with the Beating Retreat ceremony at Vijay Chowk in New Delhi.",
        hi: "गणतंत्र दिवस के समारोह का समापन 29 जनवरी को नई दिल्ली के विजय चौक पर बीटिंग रिट्रीट समारोह के साथ होता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What are the benefits of yoga?",
    hiQ: "योग के क्या लाभ हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Yoga is an ancient Indian practice that combines physical postures called asanas, breathing exercises called pranayama and meditation. Regular practice improves flexibility, strength, balance and reduces stress and anxiety.",
        hi: "योग एक प्राचीन भारतीय अभ्यास है जिसमें आसन नामक शारीरिक मुद्राएँ, प्राणायाम नामक श्वास अभ्यास और ध्यान शामिल हैं। नियमित अभ्यास से लचीलापन, शक्ति और संतुलन बढ़ता है तथा तनाव और चिंता कम होती है।",
        sel: true,
      },
      {
        en: "The United Nations declared 21 June as International Yoga Day in 2014, and the day has been celebrated around the world since 2015.",
        hi: "संयुक्त राष्ट्र ने 2014 में 21 जून को अंतर्राष्ट्रीय योग दिवस घोषित किया और 2015 से यह दिवस दुनिया भर में मनाया जाता है।",
        sel: false,
      },
      {
        en: "The Patanjali Yoga Sutras, written around two thousand years ago, describe eight limbs of yoga including yama, niyama, asana, pranayama and dhyana.",
        hi: "लगभग दो हजार वर्ष पहले लिखे गए पतंजलि योग सूत्र में योग के आठ अंगों का वर्णन है, जिनमें यम, नियम, आसन, प्राणायाम और ध्यान शामिल हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When was ISRO founded and what are its major achievements?",
    hiQ: "इसरो की स्थापना कब हुई और इसकी प्रमुख उपलब्धियाँ क्या हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Indian Space Research Organisation (ISRO) was founded on 15 August 1969. India's first satellite, Aryabhata, was launched in 1975, and ISRO has since developed the PSLV and GSLV launch vehicle families.",
        hi: "भारतीय अंतरिक्ष अनुसंधान संगठन (इसरो) की स्थापना 15 अगस्त 1969 को हुई थी। भारत का पहला उपग्रह आर्यभट्ट 1975 में प्रक्षेपित किया गया, और तब से इसरो ने पीएसएलवी और जीएसएलवी प्रक्षेपण यान परिवार विकसित किए हैं।",
        sel: true,
      },
      {
        en: "In 2014 ISRO's Mars Orbiter Mission, Mangalyaan, made India the first country to reach Mars orbit on its first attempt, at one of the lowest costs of any Mars mission.",
        hi: "2014 में इसरो के मंगल कक्षीय मिशन मंगलयान ने भारत को पहले ही प्रयास में मंगल की कक्षा में पहुँचने वाला पहला देश बना दिया, और यह मिशन किसी भी मंगल मिशन की तुलना में सबसे कम लागत वाला था।",
        sel: false,
      },
      {
        en: "ISRO's Chandrayaan-3 mission made history on 23 August 2023 when the Vikram lander soft-landed near the lunar south pole, making India the fourth country to land on the Moon.",
        hi: "इसरो के चंद्रयान-3 मिशन ने 23 अगस्त 2023 को इतिहास रच दिया जब विक्रम लैंडर ने चंद्रमा के दक्षिणी ध्रुव के पास सॉफ्ट लैंडिंग की, जिससे भारत चंद्रमा पर उतरने वाला चौथा देश बन गया।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What did Chandrayaan-3 achieve?",
    hiQ: "चंद्रयान-3 ने क्या उपलब्धि हासिल की?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Chandrayaan-3, launched on 14 July 2023, achieved a soft landing near the lunar south pole on 23 August 2023. Its Vikram lander deployed the Pragyan rover to explore the lunar surface for about one lunar day.",
        hi: "14 जुलाई 2023 को प्रक्षेपित चंद्रयान-3 ने 23 अगस्त 2023 को चंद्रमा के दक्षिणी ध्रुव के पास सॉफ्ट लैंडिंग की। इसके विक्रम लैंडर ने चंद्र सतह का अन्वेषण करने के लिए प्रज्ञान रोवर को तैनात किया, जिसने लगभग एक चंद्र दिवस काम किया।",
        sel: true,
      },
      {
        en: "India became the fourth country to achieve a soft landing on the Moon, after the Soviet Union, the United States and China, and the first to land near the lunar south pole.",
        hi: "सॉफ्ट लैंडिंग हासिल करने वाला भारत सोवियत संघ, संयुक्त राज्य अमेरिका और चीन के बाद चौथा देश बना, और चंद्रमा के दक्षिणी ध्रुव के पास उतरने वाला पहला देश बना।",
        sel: false,
      },
      {
        en: "ISRO's earlier Chandrayaan-1 mission in 2008 orbited the Moon and its instruments provided evidence of water molecules on the lunar surface.",
        hi: "इसरो के पहले चंद्रयान-1 मिशन ने 2008 में चंद्रमा की परिक्रमा की और इसके उपकरणों ने चंद्र सतह पर पानी के अणुओं के प्रमाण दिए।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the national bird of India?",
    hiQ: "भारत का राष्ट्रीय पक्षी कौन सा है?",
    type: "ENTITY",
    passages: [
      {
        en: "The Indian peafowl, commonly known as the peacock, is the national bird of India. It was declared the national bird in 1963 because of its rich cultural and religious significance.",
        hi: "भारतीय मोर, जिसे आमतौर पर मोर कहा जाता है, भारत का राष्ट्रीय पक्षी है। इसकी समृद्ध सांस्कृतिक और धार्मिक महत्ता के कारण इसे 1963 में राष्ट्रीय पक्षी घोषित किया गया।",
        sel: true,
      },
      {
        en: "The male peacock is famous for its iridescent blue-green plumage and its long train of feathers, which it fans out in a spectacular courtship dance during the monsoon.",
        hi: "नर मोर अपने चमकीले नीले-हरे पंखों और पंखों की लंबी पूँछ के लिए प्रसिद्ध है, जिसे वह मानसून के समय मनोहारी प्रणय नृत्य के दौरान फैलाता है।",
        sel: false,
      },
      {
        en: "Peacocks are protected under Schedule I of the Wildlife Protection Act of 1972, which gives them the highest level of legal protection in India.",
        hi: "मोर वन्यजीव संरक्षण अधिनियम 1972 की अनुसूची-1 के अंतर्गत संरक्षित हैं, जो उन्हें भारत में सर्वोच्च स्तर की कानूनी सुरक्षा प्रदान करता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Which is the national animal of India?",
    hiQ: "भारत का राष्ट्रीय पशु कौन सा है?",
    type: "ENTITY",
    passages: [
      {
        en: "The Bengal tiger is the national animal of India. It was declared the national animal in 1973, the same year the government launched Project Tiger to protect the species from extinction.",
        hi: "बंगाल टाइगर भारत का राष्ट्रीय पशु है। इसे 1973 में राष्ट्रीय पशु घोषित किया गया, उसी वर्ष सरकार ने प्रजाति को विलुप्त होने से बचाने के लिए प्रोजेक्ट टाइगर शुरू किया।",
        sel: true,
      },
      {
        en: "The Sundarbans, a vast mangrove forest shared by India and Bangladesh, is the largest natural habitat of the Bengal tiger.",
        hi: "भारत और बांग्लादेश के बीच फैला सुंदरबन का विशाल मैंग्रोव वन बंगाल टाइगर का सबसे बड़ा प्राकृतिक आवास है।",
        sel: false,
      },
      {
        en: "According to the tiger census of 2022, India is home to about 3,682 tigers, which is roughly three-quarters of the global wild tiger population.",
        hi: "2022 की बाघ गणना के अनुसार भारत में लगभग 3,682 बाघ हैं, जो दुनिया की जंगली बाघ आबादी का लगभग तीन-चौथाई है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How many planets are there in the solar system?",
    hiQ: "सौरमंडल में कितने ग्रह हैं?",
    type: "NUMERIC",
    passages: [
      {
        en: "There are eight planets in the solar system: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. The solar system formed about 4.6 billion years ago.",
        hi: "सौरमंडल में आठ ग्रह हैं: बुध, शुक्र, पृथ्वी, मंगल, बृहस्पति, शनि, यूरेनस और नेपच्यून। सौरमंडल का निर्माण लगभग 4.6 अरब वर्ष पहले हुआ था।",
        sel: true,
      },
      {
        en: "Pluto was reclassified as a dwarf planet by the International Astronomical Union in 2006 because it does not clear its orbit of other objects.",
        hi: "प्लूटो को 2006 में अंतर्राष्ट्रीय खगोलीय संघ द्वारा बौना ग्रह घोषित कर दिया गया क्योंकि यह अपनी कक्षा को अन्य पिंडों से साफ नहीं करता।",
        sel: false,
      },
      {
        en: "Jupiter is the largest planet in the solar system and Mercury is the closest planet to the Sun, while Venus is the hottest due to its thick atmosphere.",
        hi: "बृहस्पति सौरमंडल का सबसे बड़ा ग्रह है और बुध सूर्य के सबसे निकट का ग्रह है, जबकि शुक्र अपने घने वायुमंडल के कारण सबसे गर्म ग्रह है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is gravity?",
    hiQ: "गुरुत्वाकर्षण क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Gravity is the force of attraction between any two objects that have mass. Isaac Newton described universal gravitation in 1687, explaining that objects on Earth accelerate towards the ground at about 9.8 metres per second squared.",
        hi: "गुरुत्वाकर्षण किसी भी दो द्रव्यमान वाले पिंडों के बीच आकर्षण का बल है। आइज़क न्यूटन ने 1687 में सार्वभौमिक गुरुत्वाकर्षण का वर्णन किया और बताया कि पृथ्वी पर वस्तुएँ लगभग 9.8 मीटर प्रति सेकंड वर्ग की दर से जमीन की ओर त्वरित होती हैं।",
        sel: true,
      },
      {
        en: "Albert Einstein's general theory of relativity, published in 1915, explains gravity not as a force but as the curvature of spacetime caused by massive objects.",
        hi: "अल्बर्ट आइंस्टीन का सामान्य सापेक्षता सिद्धांत, जो 1915 में प्रकाशित हुआ, गुरुत्वाकर्षण को बल नहीं बल्कि विशाल पिंडों के कारण अंतरिक्ष-समय की वक्रता के रूप में समझाता है।",
        sel: false,
      },
      {
        en: "The gravity on the Moon is about one-sixth of Earth's gravity, which is why astronauts can jump much higher on the lunar surface.",
        hi: "चंद्रमा पर गुरुत्वाकर्षण पृथ्वी के गुरुत्वाकर्षण का लगभग छठा हिस्सा है, इसीलिए अंतरिक्ष यात्री चंद्रमा की सतह पर बहुत ऊँची छलांग लगा सकते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Why is water important for life?",
    hiQ: "जीवन के लिए पानी क्यों महत्वपूर्ण है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Water is essential for all known forms of life. The human body is about sixty percent water, which regulates temperature, transports nutrients, removes waste and enables countless chemical reactions in cells.",
        hi: "जल सभी ज्ञात जीवन रूपों के लिए आवश्यक है। मानव शरीर का लगभग साठ प्रतिशत भाग पानी है, जो तापमान नियंत्रित करता है, पोषक तत्वों का परिवहन करता है, अपशिष्ट बाहर निकालता है और कोशिकाओं में अनगिनत रासायनिक अभिक्रियाएँ संभव बनाता है।",
        sel: true,
      },
      {
        en: "Water is called the universal solvent because more substances dissolve in it than in any other liquid, which makes it vital for chemistry in living organisms.",
        hi: "पानी को सार्वभौमिक विलायक कहा जाता है क्योंकि किसी भी अन्य द्रव की तुलना में इसमें अधिक पदार्थ घुलते हैं, जिससे यह जीवित जीवों की रसायन क्रियाओं के लिए अनिवार्य है।",
        sel: false,
      },
      {
        en: "Only about 2.5 percent of the water on Earth is fresh water, and most of that is locked in glaciers and ice caps, leaving less than one percent easily available for human use.",
        hi: "पृथ्वी पर मौजूद पानी का केवल लगभग 2.5 प्रतिशत मीठा पानी है, और उसका अधिकांश हिस्सा ग्लेशियरों और बर्फ की चादरों में बंद है, जिससे एक प्रतिशत से भी कम पानी मानव उपयोग के लिए आसानी से उपलब्ध रहता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What does blood do in the human body?",
    hiQ: "मानव शरीर में रक्त का क्या कार्य है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Blood transports oxygen from the lungs to every cell and carries carbon dioxide back to the lungs. Red blood cells contain haemoglobin, the protein that binds oxygen, while white blood cells fight infection and platelets help blood clot.",
        hi: "रक्त फेफड़ों से हर कोशिका तक ऑक्सीजन पहुँचाता है और कार्बन डाइऑक्साइड वापस फेफड़ों तक ले जाता है। लाल रक्त कोशिकाओं में हीमोग्लोबिन नामक प्रोटीन होता है जो ऑक्सीजन को बाँधता है, जबकि श्वेत रक्त कोशिकाएँ संक्रमण से लड़ती हैं और प्लेटलेट्स रक्त का थक्का बनाने में मदद करती हैं।",
        sel: true,
      },
      {
        en: "An adult human body contains about five litres of blood, and plasma, the liquid part of blood, makes up about 55 percent of its volume.",
        hi: "एक वयस्क मानव शरीर में लगभग पाँच लीटर रक्त होता है, और रक्त का तरल भाग प्लाज्मा उसके आयतन का लगभग 55 प्रतिशत होता है।",
        sel: false,
      },
      {
        en: "There are four main blood groups: A, B, AB and O. People with O negative blood are called universal donors because their blood can be given to patients of any blood group.",
        hi: "रक्त के चार मुख्य समूह होते हैं: ए, बी, एबी और ओ। ओ नेगेटिव रक्त वाले लोगों को सार्वभौमिक दाता कहा जाता है क्योंकि उनका रक्त किसी भी रक्त समूह के रोगी को दिया जा सकता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Which vitamin is needed for good eyesight?",
    hiQ: "अच्छी दृष्टि के लिए कौन सा विटामिन आवश्यक है?",
    type: "ENTITY",
    passages: [
      {
        en: "Vitamin A is essential for good eyesight. It is a component of rhodopsin, a protein in the retina that helps the eyes see in low light, and its deficiency can cause night blindness.",
        hi: "अच्छी दृष्टि के लिए विटामिन ए आवश्यक है। यह रेटिना में पाए जाने वाले प्रोटीन रोडोप्सिन का घटक है जो कम रोशनी में देखने में मदद करता है, और इसकी कमी से रतौंधी हो सकती है।",
        sel: true,
      },
      {
        en: "Carrots are rich in beta-carotene, which the body converts into vitamin A. Green leafy vegetables, milk and eggs are also good sources of vitamin A.",
        hi: "गाजर बीटा-कैरोटीन से भरपूर होती है, जिसे शरीर विटामिन ए में बदलता है। हरी पत्तेदार सब्जियाँ, दूध और अंडे भी विटामिन ए के अच्छे स्रोत हैं।",
        sel: false,
      },
      {
        en: "Vitamin C, found in citrus fruits like oranges and lemons, supports immunity and helps the body absorb iron, while vitamin D from sunlight keeps bones strong.",
        hi: "संतरे और नींबू जैसे खट्टे फलों में पाया जाने वाला विटामिन सी रोग प्रतिरोधक क्षमता बढ़ाता है और शरीर में लोहे के अवशोषण में मदद करता है, जबकि धूप से मिलने वाला विटामिन डी हड्डियों को मजबूत रखता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where does most of India's tea come from?",
    hiQ: "भारत की अधिकांश चाय कहाँ से आती है?",
    type: "LOCATION",
    passages: [
      {
        en: "Assam produces more than half of India's total tea output, making it the largest tea-growing region in the country. Other important tea regions include Darjeeling in West Bengal and the Nilgiri hills in Tamil Nadu.",
        hi: "असम भारत के कुल चाय उत्पादन का आधे से अधिक हिस्सा पैदा करता है, जिससे यह देश का सबसे बड़ा चाय उत्पादक क्षेत्र है। अन्य प्रमुख चाय क्षेत्रों में पश्चिम बंगाल का दार्जिलिंग और तमिलनाडु की नीलगिरि पहाड़ियाँ शामिल हैं।",
        sel: true,
      },
      {
        en: "Tea is made from the leaves of the Camellia sinensis plant, which thrives in warm, humid climates with well-drained soil and abundant rainfall.",
        hi: "चाय कैमेलिया साइनेंसिस पौधे की पत्तियों से बनती है, जो गर्म, आर्द्र जलवायु, अच्छी जल निकासी वाली मिट्टी और पर्याप्त वर्षा में अच्छी तरह उगता है।",
        sel: false,
      },
      {
        en: "India is the second-largest producer of tea in the world after China. Chai, tea brewed with milk and spices, is one of the most popular beverages in the country.",
        hi: "चीन के बाद भारत दुनिया का दूसरा सबसे बड़ा चाय उत्पादक देश है। दूध और मसालों के साथ बनाई जाने वाली चाय देश के सबसे लोकप्रिय पेय पदार्थों में से एक है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where is coffee grown in India?",
    hiQ: "भारत में कॉफी कहाँ उगाई जाती है?",
    type: "LOCATION",
    passages: [
      {
        en: "Most of India's coffee is grown in Karnataka, in the districts of Kodagu, Chikkamagaluru and Hassan, which together account for about seventy percent of national production. Kerala and Tamil Nadu are the other major producers.",
        hi: "भारत की अधिकांश कॉफी कर्नाटक में कोडागु, चिक्कमगलुरु और हासन जिलों में उगाई जाती है, जो मिलकर राष्ट्रीय उत्पादन का लगभग सत्तर प्रतिशत करते हैं। केरल और तमिलनाडु अन्य प्रमुख उत्पादक हैं।",
        sel: true,
      },
      {
        en: "India grows two main varieties of coffee: Arabica, valued for its mild flavour, and Robusta, which is stronger and more bitter. Indian coffee is mostly shade-grown under forest trees.",
        hi: "भारत में कॉफी की दो मुख्य किस्में उगाई जाती हैं: अरेबिका, जो अपने हल्के स्वाद के लिए मूल्यवान है, और रोबस्टा, जो अधिक तीखी होती है। भारतीय कॉफी ज्यादातर वन वृक्षों की छाया में उगाई जाती है।",
        sel: false,
      },
      {
        en: "Filter coffee, made by mixing strong decoction with hot milk and frothing it in a davara-tumbler, is an iconic drink of Tamil Nadu and Karnataka.",
        hi: "फिल्टर कॉफी, जो तेज काढ़े को गर्म दूध के साथ मिलाकर डबरा-टंबलर में झाग बनाकर बनाई जाती है, तमिलनाडु और कर्नाटक का प्रतिष्ठित पेय है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who issues currency notes in India?",
    hiQ: "भारत में मुद्रा नोट कौन जारी करता है?",
    type: "ENTITY",
    passages: [
      {
        en: "Currency notes in India are issued by the Reserve Bank of India (RBI), the country's central bank. The RBI was established in 1935 and was nationalised in 1949.",
        hi: "भारत में मुद्रा नोट देश का केंद्रीय बैंक भारतीय रिज़र्व बैंक (आरबीआई) जारी करता है। आरबीआई की स्थापना 1935 में हुई थी और 1949 में इसका राष्ट्रीयकरण किया गया।",
        sel: true,
      },
      {
        en: "The Indian rupee symbol ₹ was officially adopted in 2010. The symbol combines the Devanagari letter ra and the Latin capital letter R.",
        hi: "भारतीय रुपये का चिह्न ₹ 2010 में आधिकारिक रूप से अपनाया गया। यह चिह्न देवनागरी अक्षर र और लैटिन बड़े अक्षर आर का संयोजन है।",
        sel: false,
      },
      {
        en: "The one-rupee note is a notable exception: it is issued by the Ministry of Finance and bears the signature of the Finance Secretary, not the RBI Governor.",
        hi: "एक रुपये का नोट एक उल्लेखनीय अपवाद है: इसे वित्त मंत्रालय जारी करता है और इस पर आरबीआई गवर्नर के नहीं, बल्कि वित्त सचिव के हस्ताक्षर होते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is UPI and how does it work?",
    hiQ: "यूपीआई क्या है और यह कैसे काम करता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Unified Payments Interface (UPI) is an instant real-time payment system launched in 2016 by the National Payments Corporation of India (NPCI). It lets users transfer money between bank accounts instantly using a smartphone and a virtual payment address.",
        hi: "यूनिफाइड पेमेंट्स इंटरफेस (यूपीआई) एक त्वरित रीयल-टाइम भुगतान प्रणाली है जिसे 2016 में भारतीय राष्ट्रीय भुगतान निगम (एनपीसीआई) ने शुरू किया। यह उपयोगकर्ताओं को स्मार्टफोन और वर्चुअल भुगतान पते का उपयोग करके बैंक खातों के बीच तुरंत पैसे भेजने की सुविधा देता है।",
        sel: true,
      },
      {
        en: "UPI supports payments through QR codes, mobile numbers and UPI IDs, and works with apps such as Google Pay, PhonePe and BHIM.",
        hi: "यूपीआई क्यूआर कोड, मोबाइल नंबर और यूपीआई आईडी के माध्यम से भुगतान की सुविधा देता है, और गूगल पे, फोनपे और भीम जैसे ऐप्स के साथ काम करता है।",
        sel: false,
      },
      {
        en: "UPI has become one of the largest payment systems in the world, processing more than ten billion transactions in a single month by 2024.",
        hi: "यूपीआई दुनिया की सबसे बड़ी भुगतान प्रणालियों में से एक बन गई है, जिसने 2024 तक एक ही महीने में दस अरब से अधिक लेनदेन संसाधित किए।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When did the Delhi Metro start?",
    hiQ: "दिल्ली मेट्रो कब शुरू हुई?",
    type: "NUMERIC",
    passages: [
      {
        en: "The Delhi Metro began operations on 24 December 2002 with its first section between Shahdara and Tis Hazari on the Red Line. It was built and is operated by the Delhi Metro Rail Corporation (DMRC).",
        hi: "दिल्ली मेट्रो का परिचालन 24 दिसंबर 2002 को रेड लाइन पर शाहदरा से तीस हजारी के बीच अपने पहले खंड के साथ शुरू हुआ। इसे दिल्ली मेट्रो रेल कॉर्पोरेशन (डीएमआरसी) ने बनाया और इसका परिचालन करती है।",
        sel: true,
      },
      {
        en: "E. Sreedharan, known as the Metro Man of India, led the Delhi Metro project as its first managing director and is credited with completing it ahead of schedule.",
        hi: "भारत के मेट्रो मैन के नाम से प्रसिद्ध ई. श्रीधरन ने दिल्ली मेट्रो परियोजना का पहले प्रबंध निदेशक के रूप में नेतृत्व किया और इसे तय समय से पहले पूरा करने का श्रेय उन्हें जाता है।",
        sel: false,
      },
      {
        en: "The Delhi Metro network has grown to about 390 kilometres across multiple lines, making it one of the largest metro systems in the world.",
        hi: "दिल्ली मेट्रो नेटवर्क कई लाइनों पर लगभग 390 किलोमीटर तक विस्तृत हो चुका है, जिससे यह दुनिया की सबसे बड़ी मेट्रो प्रणालियों में से एक है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who are the dabbawalas of Mumbai?",
    hiQ: "मुंबई के डब्बावाले कौन हैं?",
    type: "PERSON",
    passages: [
      {
        en: "The dabbawalas of Mumbai are a network of about five thousand delivery men who transport over two hundred thousand home-cooked lunch boxes, called dabbas, from homes to offices every day. The service began in 1890.",
        hi: "मुंबई के डब्बावाले लगभग पाँच हजार वितरणकर्मियों का एक नेटवर्क हैं जो हर दिन घरों से दफ्तरों तक दो लाख से अधिक घर के बने भोजन के डिब्बे पहुँचाते हैं। यह सेवा 1890 में शुरू हुई थी।",
        sel: true,
      },
      {
        en: "Dabbawalas use a colour-coded marking system of letters and symbols to sort lunch boxes at railway stations and deliver them to the right office by bicycle and local train.",
        hi: "डब्बावाले रेलवे स्टेशनों पर टिफिन छाँटने और साइकिल व लोकल ट्रेन से सही दफ्तर तक पहुँचाने के लिए अक्षरों और चिह्नों की रंग-कोडित प्रणाली का उपयोग करते हैं।",
        sel: false,
      },
      {
        en: "The dabbawala system is famous for its nearly error-free performance, with an error rate of about one in sixteen million deliveries, which earned it a Six Sigma rating and a Harvard Business School case study.",
        hi: "डब्बावाला प्रणाली अपने लगभग त्रुटिहीन प्रदर्शन के लिए प्रसिद्ध है — लगभग एक करोड़ साठ लाख डिलीवरी में केवल एक गलती — जिसके कारण इसे सिक्स सिग्मा रेटिंग और हार्वर्ड बिज़नेस स्कूल का केस स्टडी बनने का गौरव मिला।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What does namaste mean?",
    hiQ: "नमस्ते का क्या अर्थ है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Namaste is a traditional Indian greeting performed by pressing the palms together near the chest and bowing slightly. The word means 'I bow to the divine in you' and expresses respect between two people.",
        hi: "नमस्ते एक पारंपरिक भारतीय अभिवादन है जिसमें दोनों हथेलियों को छाती के पास जोड़कर हल्का झुका जाता है। इस शब्द का अर्थ है 'मैं आपके भीतर के दिव्य को प्रणाम करता हूँ' और यह दो लोगों के बीच सम्मान व्यक्त करता है।",
        sel: true,
      },
      {
        en: "The folded-hands gesture associated with namaste is called anjali mudra and is widely used in yoga and classical Indian dance.",
        hi: "नमस्ते से जुड़ी हथेलियाँ जोड़ने की मुद्रा को अंजलि मुद्रा कहा जाता है और यह योग तथा भारतीय शास्त्रीय नृत्य में व्यापक रूप से प्रयुक्त होती है।",
        sel: false,
      },
      {
        en: "During the COVID-19 pandemic, namaste became popular worldwide as a respectful, contactless alternative to the handshake.",
        hi: "कोविड-19 महामारी के दौरान नमस्ते हैंडशेक के सम्मानजनक और बिना-संपर्क वाले विकल्प के रूप में दुनिया भर में लोकप्रिय हो गया।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is Ayurveda?",
    hiQ: "आयुर्वेद क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Ayurveda is an ancient Indian system of medicine that is more than five thousand years old. It balances the three doshas — vata, pitta and kapha — through diet, herbs, lifestyle and treatments such as massage and panchakarma.",
        hi: "आयुर्वेद भारत की पाँच हजार वर्षों से भी पुरानी चिकित्सा पद्धति है। यह आहार, जड़ी-बूटियों, जीवनशैली और मालिश तथा पंचकर्म जैसे उपचारों के माध्यम से तीन दोषों — वात, पित्त और कफ — का संतुलन बनाए रखती है।",
        sel: true,
      },
      {
        en: "The foundational texts of Ayurveda are the Charaka Samhita, which focuses on internal medicine, and the Sushruta Samhita, which describes surgical procedures.",
        hi: "आयुर्वेद के मूल ग्रंथ चरक संहिता हैं, जो आंतरिक चिकित्सा पर केंद्रित है, और सुश्रुत संहिता, जिसमें शल्य चिकित्सा प्रक्रियाओं का वर्णन है।",
        sel: false,
      },
      {
        en: "The Government of India created the Ministry of AYUSH in 2014 to promote Ayurveda, Yoga, Unani, Siddha and Homeopathy.",
        hi: "भारत सरकार ने 2014 में आयुर्वेद, योग, यूनानी, सिद्ध और होम्योपैथी को बढ़ावा देने के लिए आयुष मंत्रालय की स्थापना की।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who built the Red Fort and when?",
    hiQ: "लाल किला किसने और कब बनवाया?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Red Fort in Delhi was built by Mughal emperor Shah Jahan between 1639 and 1648, when the Mughal capital shifted from Agra to Shahjahanabad. It is named for its massive walls of red sandstone.",
        hi: "दिल्ली का लाल किला मुगल सम्राट शाहजहाँ ने 1639 से 1648 के बीच बनवाया था, जब मुगल राजधानी आगरा से शाहजहाँनाबाद स्थानांतरित हुई। इसका नाम लाल बलुआ पत्थर की विशाल दीवारों के कारण पड़ा।",
        sel: true,
      },
      {
        en: "Every year on Independence Day, the Prime Minister of India hoists the national flag at the Red Fort and addresses the nation from its ramparts.",
        hi: "प्रत्येक वर्ष स्वतंत्रता दिवस पर भारत के प्रधानमंत्री लाल किले पर राष्ट्रीय ध्वज फहराते हैं और इसकी प्राचीर से राष्ट्र को संबोधित करते हैं।",
        sel: false,
      },
      {
        en: "The Red Fort was declared a UNESCO World Heritage Site in 2007. Its notable structures include the Lahori Gate, the Diwan-i-Aam hall of public audience and the Moti Masjid.",
        hi: "लाल किले को 2007 में यूनेस्को विश्व धरोहर स्थल घोषित किया गया। इसकी प्रमुख इमारतों में लाहौरी गेट, सार्वजनिक दर्शन का दीवान-ए-आम और मोती मस्जिद शामिल हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the Qutub Minar?",
    hiQ: "कुतुब मीनार क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Qutub Minar is a 73-metre tall minaret in Delhi, started in 1193 by Qutb-ud-din Aibak, the first ruler of the Delhi Sultanate, and completed by his successor Iltutmish.",
        hi: "कुतुब मीनार दिल्ली में 73 मीटर ऊँची मीनार है, जिसे 1193 में दिल्ली सल्तनत के पहले शासक कुतुबुद्दीन ऐबक ने शुरू करवाया और उनके उत्तराधिकारी इल्तुतमिश ने पूरा करवाया।",
        sel: true,
      },
      {
        en: "The Qutub Minar, built of red sandstone and marble, is the tallest brick minaret in the world and is part of a UNESCO World Heritage Site designated in 1993.",
        hi: "लाल बलुआ पत्थर और संगमरमर से बनी कुतुब मीनार दुनिया की सबसे ऊँची ईंटों वाली मीनार है और 1993 में घोषित यूनेस्को विश्व धरोहर स्थल का हिस्सा है।",
        sel: false,
      },
      {
        en: "Inside the Qutub complex stands the Iron Pillar, which dates to the fourth century and is famous for its remarkable resistance to rusting.",
        hi: "कुतुब परिसर में लौह स्तंभ खड़ा है, जो चौथी शताब्दी का है और जंग न लगने की अपनी अद्भुत क्षमता के लिए प्रसिद्ध है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the Koh-i-Noor diamond?",
    hiQ: "कोहिनूर हीरा क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Koh-i-Noor is a famous diamond of 105.6 carats that was mined in the Golconda region of India. It came into British possession in 1849 after the annexation of Punjab and is now part of the British Crown Jewels.",
        hi: "कोहिनूर 105.6 कैरेट का प्रसिद्ध हीरा है जो भारत के गोलकुंडा क्षेत्र की खानों से निकाला गया था। 1849 में पंजाब के विलय के बाद यह ब्रिटिश कब्जे में आया और अब ब्रिटिश राजमुकुट के रत्नों का हिस्सा है।",
        sel: true,
      },
      {
        en: "The name Koh-i-Noor means 'Mountain of Light' in Persian. The diamond has a long history and passed through the hands of Mughal, Persian and Afghan rulers.",
        hi: "कोहिनूर नाम का फारसी में अर्थ है 'प्रकाश का पर्वत'। इस हीरे का इतिहास बहुत लंबा है और यह मुगल, फारसी और अफगान शासकों के हाथों से होकर गुजरा है।",
        sel: false,
      },
      {
        en: "India, Pakistan and Afghanistan have all claimed ownership of the Koh-i-Noor at various times, but the British government has declined requests to return it.",
        hi: "भारत, पाकिस्तान और अफगानिस्तान ने अलग-अलग समय पर कोहिनूर पर अपना दावा किया है, लेकिन ब्रिटिश सरकार ने इसे लौटाने के अनुरोधों को ठुकरा दिया है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where is the Golden Temple located?",
    hiQ: "स्वर्ण मंदिर कहाँ स्थित है?",
    type: "LOCATION",
    passages: [
      {
        en: "The Golden Temple, also known as Harmandir Sahib, is located in Amritsar, Punjab. It is the holiest shrine of Sikhism and was founded by the fourth Sikh Guru, Guru Ram Das, in the sixteenth century.",
        hi: "स्वर्ण मंदिर, जिसे हरमंदिर साहिब भी कहा जाता है, पंजाब के अमृतसर शहर में स्थित है। यह सिख धर्म का सबसे पवित्र तीर्थस्थल है और इसकी स्थापना चौथे सिख गुरु, गुरु रामदास ने सोलहवीं शताब्दी में की थी।",
        sel: true,
      },
      {
        en: "The upper part of the Golden Temple is covered with gold leaf, which was applied during the reign of Maharaja Ranjit Singh in the early nineteenth century.",
        hi: "स्वर्ण मंदिर का ऊपरी हिस्सा सोने की परत से मढ़ा हुआ है, जो उन्नीसवीं शताब्दी के आरंभ में महाराजा रणजीत सिंह के शासनकाल में चढ़ाई गई थी।",
        sel: false,
      },
      {
        en: "The Golden Temple runs a langar, a community kitchen that serves free vegetarian meals to tens of thousands of visitors every day regardless of religion or background.",
        hi: "स्वर्ण मंदिर में लंगर चलता है — एक सामुदायिक रसोई जो धर्म या पृष्ठभूमि की परवाह किए बिना हर दिन हजारों आगंतुकों को मुफ्त शाकाहारी भोजन परोसती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the Kumbh Mela?",
    hiQ: "कुंभ मेला क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Kumbh Mela is the largest peaceful religious gathering in the world, where millions of pilgrims bathe in sacred rivers. It rotates among four cities — Prayagraj, Haridwar, Ujjain and Nashik — every twelve years.",
        hi: "कुंभ मेला दुनिया का सबसे बड़ा शांतिपूर्ण धार्मिक समागम है, जिसमें करोड़ों श्रद्धालु पवित्र नदियों में स्नान करते हैं। यह हर बारह वर्ष में चार शहरों — प्रयागराज, हरिद्वार, उज्जैन और नासिक — के बीच बारी-बारी से आयोजित होता है।",
        sel: true,
      },
      {
        en: "UNESCO inscribed the Kumbh Mela on its Representative List of Intangible Cultural Heritage of Humanity in 2017.",
        hi: "यूनेस्को ने 2017 में कुंभ मेले को मानवता की अमूर्त सांस्कृतिक धरोहर की प्रतिनिधि सूची में शामिल किया।",
        sel: false,
      },
      {
        en: "The origin of the Kumbh Mela is linked to the legend of samudra manthan, the churning of the ocean, during which drops of the nectar of immortality fell at the four host cities.",
        hi: "कुंभ मेले की उत्पत्ति समुद्र मंथन की कथा से जुड़ी है, जिसके दौरान अमृत की बूंदें चार मेज़बान शहरों में गिरी थीं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who is known as the Iron Man of India?",
    hiQ: "भारत का लौह पुरुष किसे कहा जाता है?",
    type: "PERSON",
    passages: [
      {
        en: "Sardar Vallabhbhai Patel is known as the Iron Man of India for his role in unifying more than 560 princely states into the Indian Union after independence in 1947. He served as the first Deputy Prime Minister and Home Minister of India.",
        hi: "सरदार वल्लभभाई पटेल को भारत का लौह पुरुष कहा जाता है, क्योंकि 1947 में स्वतंत्रता के बाद उन्होंने 560 से अधिक रियासतों को भारतीय संघ में मिलाने में महत्वपूर्ण भूमिका निभाई। वे भारत के पहले उप प्रधानमंत्री और गृह मंत्री बने।",
        sel: true,
      },
      {
        en: "The Statue of Unity, a 182-metre tall monument dedicated to Patel and the tallest statue in the world, was inaugurated in Gujarat in 2018.",
        hi: "पटेल को समर्पित 182 मीटर ऊँची स्टैच्यू ऑफ यूनिटी, जो दुनिया की सबसे ऊँची प्रतिमा है, 2018 में गुजरात में अनावरण की गई।",
        sel: false,
      },
      {
        en: "In 1928 Patel led the Bardoli Satyagraha, a successful farmers' campaign against unfair taxes, after which Mahatma Gandhi gave him the title Sardar, meaning leader.",
        hi: "1928 में पटेल ने बारदोली सत्याग्रह का नेतृत्व किया, जो अनुचित करों के खिलाफ किसानों का सफल अभियान था, और इसके बाद महात्मा गांधी ने उन्हें सरदार की उपाधि दी, जिसका अर्थ है नेता।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who wrote the national anthem of India?",
    hiQ: "भारत का राष्ट्रगान किसने लिखा?",
    type: "PERSON",
    passages: [
      {
        en: "The national anthem of India, Jana Gana Mana, was written by Rabindranath Tagore. It was first sung at the Calcutta session of the Indian National Congress in 1911 and adopted as the national anthem in 1950.",
        hi: "भारत का राष्ट्रगान जन गण मन रवींद्रनाथ टैगोर ने लिखा था। इसे पहली बार 1911 में भारतीय राष्ट्रीय कांग्रेस के कलकत्ता अधिवेशन में गाया गया और 1950 में राष्ट्रगान के रूप में अपनाया गया।",
        sel: true,
      },
      {
        en: "Rabindranath Tagore was the first Asian to win the Nobel Prize in Literature, which he received in 1913 for his collection of poems called Gitanjali.",
        hi: "रवींद्रनाथ टैगोर साहित्य का नोबेल पुरस्कार जीतने वाले पहले एशियाई थे, जो उन्हें 1913 में उनकी कविताओं के संग्रह गीतांजलि के लिए मिला था।",
        sel: false,
      },
      {
        en: "Tagore also composed Amar Shonar Bangla, which later became the national anthem of Bangladesh, and founded Visva-Bharati University in Shantiniketan in 1921.",
        hi: "टैगोर ने अमार शोनार बांग्ला की रचना भी की, जो बाद में बांग्लादेश का राष्ट्रगान बना, और 1921 में शांतिनिकेतन में विश्व-भारती विश्वविद्यालय की स्थापना की।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is India Gate?",
    hiQ: "इंडिया गेट क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "India Gate is a 42-metre high war memorial arch in New Delhi, designed by Sir Edwin Lutyens and completed in 1931. It commemorates about 84,000 Indian soldiers who died in the First World War.",
        hi: "इंडिया गेट नई दिल्ली में 42 मीटर ऊँचा युद्ध स्मारक द्वार है, जिसे सर एडविन लुटियन्स ने डिज़ाइन किया और जो 1931 में बनकर तैयार हुआ। यह प्रथम विश्व युद्ध में शहीद हुए लगभग 84,000 भारतीय सैनिकों की स्मृति में बना है।",
        sel: true,
      },
      {
        en: "Beneath the arch burns the Amar Jawan Jyoti, an eternal flame added in 1972 in memory of soldiers who died in the Indo-Pakistani War of 1971.",
        hi: "द्वार के नीचे अमर जवान ज्योति जलती है, जो 1971 के भारत-पाकिस्तान युद्ध में शहीद हुए सैनिकों की स्मृति में 1972 में स्थापित की गई अखंड ज्योति है।",
        sel: false,
      },
      {
        en: "The Republic Day parade passes through India Gate every year on 26 January as it proceeds along Kartavya Path towards the Red Fort area.",
        hi: "गणतंत्र दिवस की परेड हर वर्ष 26 जनवरी को इंडिया गेट के पास से गुजरती हुई कर्तव्य पथ के साथ आगे बढ़ती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the Panchayati Raj system in India?",
    hiQ: "भारत में पंचायती राज व्यवस्था क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Panchayati Raj is the system of rural local self-government in India, given constitutional status by the 73rd Amendment of 1992. It has three levels: Gram Panchayat at the village, Panchayat Samiti at the block and Zilla Parishad at the district level.",
        hi: "पंचायती राज भारत में ग्रामीण स्थानीय स्वशासन की व्यवस्था है, जिसे 1992 के 73वें संविधान संशोधन द्वारा संवैधानिक दर्जा मिला। इसके तीन स्तर हैं: गाँव में ग्राम पंचायत, ब्लॉक में पंचायत समिति और जिले में जिला परिषद।",
        sel: true,
      },
      {
        en: "Mahatma Gandhi advocated Gram Swaraj, village self-rule, arguing that true democracy must begin at the village level.",
        hi: "महात्मा गांधी ने ग्राम स्वराज की वकालत की थी, यह तर्क देते हुए कि सच्चा लोकतंत्र गाँव के स्तर से शुरू होना चाहिए।",
        sel: false,
      },
      {
        en: "The 73rd Amendment reserves at least one-third of all panchayat seats and leadership positions for women, and many states have raised this to fifty percent.",
        hi: "73वें संशोधन में पंचायत की कम से कम एक-तिहाई सीटें और नेतृत्व पद महिलाओं के लिए आरक्षित हैं, और कई राज्यों ने इसे पचास प्रतिशत तक बढ़ा दिया है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What was the Green Revolution in India?",
    hiQ: "भारत में हरित क्रांति क्या थी?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Green Revolution was a period of agricultural transformation in India during the 1960s. High-yielding varieties of wheat, developed with the help of agronomist Norman Borlaug, were introduced along with irrigation and fertilizers, making India self-sufficient in food grains.",
        hi: "हरित क्रांति 1960 के दशक में भारत में कृषि परिवर्तन का दौर था। कृषि वैज्ञानिक नॉर्मन बोरलॉग की मदद से विकसित गेहूँ की अधिक उपज देने वाली किस्मों को सिंचाई और उर्वरकों के साथ अपनाया गया, जिससे भारत खाद्यान्न में आत्मनिर्भर बन गया।",
        sel: true,
      },
      {
        en: "M. S. Swaminathan, an Indian agricultural scientist, played a leading role in the Green Revolution in India and is known as its father in the country.",
        hi: "भारतीय कृषि वैज्ञानिक एम. एस. स्वामीनाथन ने भारत में हरित क्रांति में अग्रणी भूमिका निभाई और उन्हें देश में इसका जनक माना जाता है।",
        sel: false,
      },
      {
        en: "Punjab, Haryana and western Uttar Pradesh benefited the most from the Green Revolution, and wheat production in India increased more than threefold between 1960 and 1990.",
        hi: "हरित क्रांति का सबसे अधिक लाभ पंजाब, हरियाणा और पश्चिमी उत्तर प्रदेश को मिला, और 1960 से 1990 के बीच भारत में गेहूँ का उत्पादन तीन गुना से अधिक बढ़ गया।",
        sel: false,
      },
    ],
  },
  {
    enQ: "When was the first census of India conducted?",
    hiQ: "भारत की पहली जनगणना कब हुई थी?",
    type: "NUMERIC",
    passages: [
      {
        en: "The first complete census of India was conducted in 1881 under British administration. Since then, the census has been held every ten years across the country.",
        hi: "भारत की पहली पूर्ण जनगणना 1881 में ब्रिटिश प्रशासन के अधीन हुई थी। तब से यह जनगणना देश भर में हर दस वर्ष में कराई जाती है।",
        sel: true,
      },
      {
        en: "The census of India is conducted by the Office of the Registrar General and Census Commissioner under the Ministry of Home Affairs, governed by the Census Act of 1948.",
        hi: "भारत की जनगणना गृह मंत्रालय के अधीन महापंजीयक एवं जनगणना आयुक्त कार्यालय द्वारा की जाती है, और यह 1948 के जनगणना अधिनियम द्वारा संचालित है।",
        sel: false,
      },
      {
        en: "According to the 2011 census, the population of India was about 121 crore (1.21 billion). The 2021 census was postponed due to the COVID-19 pandemic.",
        hi: "2011 की जनगणना के अनुसार भारत की जनसंख्या लगभग 121 करोड़ (1.21 अरब) थी। कोविड-19 महामारी के कारण 2021 की जनगणना स्थगित कर दी गई थी।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What do elephants eat?",
    hiQ: "हाथी क्या खाते हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Elephants are herbivores and eat grass, leaves, bark, roots and fruit. An adult elephant can consume up to 150 kilograms of food and drink about 200 litres of water in a single day.",
        hi: "हाथी शाकाहारी होते हैं और घास, पत्तियाँ, छाल, जड़ें और फल खाते हैं। एक वयस्क हाथी एक ही दिन में 150 किलोग्राम तक भोजन खा सकता है और लगभग 200 लीटर पानी पी सकता है।",
        sel: true,
      },
      {
        en: "The Asian elephant was declared the national heritage animal of India in 2010 to focus attention on its conservation, as its population is threatened by habitat loss.",
        hi: "एशियाई हाथी को 2010 में भारत का राष्ट्रीय धरोहर पशु घोषित किया गया ताकि इसके संरक्षण पर ध्यान केंद्रित हो सके, क्योंकि आवास की कमी से इसकी आबादी खतरे में है।",
        sel: false,
      },
      {
        en: "Elephant herds are led by the oldest female, called the matriarch, and elephants are known for their excellent memory and strong social bonds.",
        hi: "हाथियों के झुंड का नेतृत्व सबसे उम्रदराज मादा करती है, जिसे मातृसत्ता कहते हैं, और हाथी अपनी उत्कृष्ट स्मरणशक्ति और मजबूत सामाजिक बंधनों के लिए जाने जाते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the national flower of India?",
    hiQ: "भारत का राष्ट्रीय फूल कौन सा है?",
    type: "ENTITY",
    passages: [
      {
        en: "The lotus, Nelumbo nucifera, is the national flower of India. It symbolises purity, beauty and spiritual awakening because it blooms in muddy water yet remains clean and unstained.",
        hi: "कमल, जिसे वैज्ञानिक नाम नेलुम्बो न्यूसिफेरा से जाना जाता है, भारत का राष्ट्रीय फूल है। यह पवित्रता, सौंदर्य और आध्यात्मिक जागरण का प्रतीक है क्योंकि यह कीचड़ भरे पानी में खिलता है फिर भी स्वच्छ और निष्कलंक रहता है।",
        sel: true,
      },
      {
        en: "The lotus is sacred in Hindu, Buddhist and Jain traditions, and deities such as Lakshmi and Saraswati are often depicted seated on a lotus.",
        hi: "कमल हिंदू, बौद्ध और जैन परंपराओं में पवित्र है, और लक्ष्मी तथा सरस्वती जैसी देवियों को अक्सर कमल पर विराजमान दिखाया जाता है।",
        sel: false,
      },
      {
        en: "Lotus leaves are highly water-repellent, a property called the lotus effect, which has inspired self-cleaning coatings in modern technology.",
        hi: "कमल की पत्तियाँ पानी को पूरी तरह दूर रखती हैं, इस गुण को कमल प्रभाव कहा जाता है, और इसने आधुनिक तकनीक में स्वयं-सफाई करने वाली परतों को प्रेरित किया है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Which fruit is called the king of fruits in India?",
    hiQ: "भारत में किस फल को फलों का राजा कहा जाता है?",
    type: "ENTITY",
    passages: [
      {
        en: "The mango is called the king of fruits in India and is also the country's national fruit. India grows more than 1,500 varieties of mango, including Alphonso, Kesar, Dasheri, Langra and Totapuri.",
        hi: "आम को भारत में फलों का राजा कहा जाता है और यह देश का राष्ट्रीय फल भी है। भारत में आम की 1,500 से अधिक किस्में उगाई जाती हैं, जिनमें अल्फांसो, केसर, दशहरी, लंगड़ा और तोतापुरी शामिल हैं।",
        sel: true,
      },
      {
        en: "The mango season in India runs mainly from March to July. Uttar Pradesh, Andhra Pradesh, Karnataka and Maharashtra are among the largest mango-producing states.",
        hi: "भारत में आम का मौसम मुख्य रूप से मार्च से जुलाई तक रहता है। उत्तर प्रदेश, आंध्र प्रदेश, कर्नाटक और महाराष्ट्र आम उत्पादन करने वाले सबसे बड़े राज्यों में शामिल हैं।",
        sel: false,
      },
      {
        en: "Alphonso, known locally as Hapus, is prized for its sweet flavour and saffron-coloured pulp, and is mainly grown in the Konkan region of Maharashtra.",
        hi: "अल्फांसो, जिसे स्थानीय रूप से हापुस कहा जाता है, अपने मीठे स्वाद और केसरिया गूदे के लिए बेशकीमती है, और यह मुख्य रूप से महाराष्ट्र के कोंकण क्षेत्र में उगाया जाता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who invented the internet?",
    hiQ: "इंटरनेट का आविष्कार किसने किया?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The internet was not invented by a single person. It evolved from ARPANET, a research network funded by the United States Department of Defense in 1969, and was standardised on the TCP/IP protocol developed by Vint Cerf and Bob Kahn in the 1970s.",
        hi: "इंटरनेट का आविष्कार किसी एक व्यक्ति ने नहीं किया। यह 1969 में संयुक्त राज्य अमेरिका के रक्षा विभाग द्वारा वित्तपोषित अनुसंधान नेटवर्क अर्पानेट से विकसित हुआ, और 1970 के दशक में विंट सर्फ और बॉब कान द्वारा विकसित टीसीपी/आईपी प्रोटोकॉल पर मानकीकृत हुआ।",
        sel: true,
      },
      {
        en: "The World Wide Web, the system of linked web pages used today, was invented by Tim Berners-Lee at CERN in 1989 while he was working on ways to share information among scientists.",
        hi: "वर्ल्ड वाइड वेब, आज प्रयुक्त जुड़े हुए वेब पेजों की प्रणाली, 1989 में सर्न में टिम बर्नर्स-ली ने बनाई थी, जब वे वैज्ञानिकों के बीच सूचना साझा करने के तरीकों पर काम कर रहे थे।",
        sel: false,
      },
      {
        en: "Public internet access in India began in 1995 through the state-owned company VSNL. Today, India has one of the largest numbers of internet users in the world.",
        hi: "भारत में सार्वजनिक इंटरनेट सेवा 1995 में सरकारी कंपनी वीएसएनएल के माध्यम से शुरू हुई। आज भारत दुनिया में सबसे अधिक इंटरनेट उपयोगकर्ताओं वाले देशों में से एक है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What causes climate change?",
    hiQ: "जलवायु परिवर्तन के क्या कारण हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Climate change is mainly caused by greenhouse gases such as carbon dioxide and methane, released by burning fossil fuels, deforestation and industrial processes. These gases trap heat in the atmosphere, raising the Earth's average temperature.",
        hi: "जलवायु परिवर्तन मुख्य रूप से कार्बन डाइऑक्साइड और मीथेन जैसी ग्रीनहाउस गैसों के कारण होता है, जो जीवाश्म ईंधन जलाने, वनों की कटाई और औद्योगिक प्रक्रियाओं से निकलती हैं। ये गैसें वायुमंडल में ऊष्मा को रोककर पृथ्वी का औसत तापमान बढ़ाती हैं।",
        sel: true,
      },
      {
        en: "The Paris Agreement, adopted in 2015, aims to keep global warming well below 2 degrees Celsius above pre-industrial levels, and to pursue efforts to limit it to 1.5 degrees.",
        hi: "2015 में अपनाया गया पेरिस समझौता ग्लोबल वार्मिंग को औद्योगिक-पूर्व स्तर से 2 डिग्री सेल्सियस से काफी नीचे रखने और इसे 1.5 डिग्री तक सीमित करने के प्रयासों का लक्ष्य रखता है।",
        sel: false,
      },
      {
        en: "India has committed to reaching 500 gigawatts of non-fossil electricity capacity by 2030 and to achieving net-zero emissions by 2070.",
        hi: "भारत ने 2030 तक 500 गीगावाट गैर-जीवाश्म बिजली क्षमता हासिल करने और 2070 तक शुद्ध-शून्य उत्सर्जन प्राप्त करने की प्रतिबद्धता जताई है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How do solar panels work?",
    hiQ: "सौर पैनल कैसे काम करते हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Solar panels convert sunlight into electricity using photovoltaic cells made of silicon. When photons from sunlight strike the cells, they knock electrons loose, creating an electric current that is converted from direct current to alternating current by an inverter.",
        hi: "सौर पैनल सिलिकॉन से बनी फोटोवोल्टिक कोशिकाओं का उपयोग करके सूर्य के प्रकाश को बिजली में बदलते हैं। जब सूर्य के प्रकाश के फोटॉन कोशिकाओं से टकराते हैं, तो वे इलेक्ट्रॉनों को मुक्त करते हैं, जिससे विद्युत धारा बनती है जिसे इनवर्टर द्वारा डायरेक्ट करंट से अल्टरनेटिंग करंट में बदला जाता है।",
        sel: true,
      },
      {
        en: "The Sun is about 150 million kilometres from Earth, and its light takes approximately eight minutes to reach our planet.",
        hi: "सूर्य पृथ्वी से लगभग 15 करोड़ किलोमीटर दूर है, और उसका प्रकाश हमारे ग्रह तक पहुँचने में लगभग आठ मिनट लेता है।",
        sel: false,
      },
      {
        en: "The Bhadla Solar Park in Rajasthan is one of the largest solar parks in the world, covering thousands of hectares of desert land.",
        hi: "राजस्थान का भड़ला सोलर पार्क दुनिया के सबसे बड़े सौर पार्कों में से एक है, जो हजारों हेक्टेयर रेगिस्तानी भूमि में फैला है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Why are the Himalayas called the water tower of Asia?",
    hiQ: "हिमालय को एशिया का जल स्तंभ क्यों कहा जाता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Himalayas are called the water tower of Asia because their glaciers store vast amounts of fresh water and feed major rivers such as the Ganga, Indus, Brahmaputra, Yangtze and Mekong, which supply water to about two billion people.",
        hi: "हिमालय को एशिया का जल स्तंभ कहा जाता है क्योंकि इसके ग्लेशियर विशाल मात्रा में मीठा पानी संचित रखते हैं और गंगा, सिंधु, ब्रह्मपुत्र, यांग्त्ज़ी और मेकांग जैसी प्रमुख नदियों को जल देते हैं, जिन पर लगभग दो अरब लोग निर्भर हैं।",
        sel: true,
      },
      {
        en: "The monsoon interacts with the Himalayan range, causing heavy orographic rainfall on its southern slopes, which sustains forests and agriculture across the region.",
        hi: "मानसून हिमालय श्रृंखला से टकराता है, जिससे इसकी दक्षिणी ढलानों पर भारी पर्वतीय वर्षा होती है, जो पूरे क्षेत्र के जंगलों और कृषि को सहारा देती है।",
        sel: false,
      },
      {
        en: "Rising global temperatures are causing Himalayan glaciers to melt faster, which scientists warn could affect water availability for hundreds of millions of people in the coming decades.",
        hi: "बढ़ते वैश्विक तापमान के कारण हिमालय के ग्लेशियर तेजी से पिघल रहे हैं, और वैज्ञानिकों ने चेतावनी दी है कि आने वाले दशकों में इससे करोड़ों लोगों की जल उपलब्धता प्रभावित हो सकती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is Bihu?",
    hiQ: "बिहू क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Bihu is the main festival of Assam, celebrated in three forms: Bohag Bihu or Rongali Bihu in April marking the Assamese New Year and the start of the sowing season, Kati Bihu in October, and Magh Bihu in January marking the harvest.",
        hi: "बिहू असम का प्रमुख त्योहार है, जो तीन रूपों में मनाया जाता है: अप्रैल में बोहाग बिहू या रोंगाली बिहू, जो असमिया नववर्ष और बुआई के मौसम की शुरुआत का प्रतीक है, अक्टूबर में कटि बिहू, और जनवरी में माघ बिहू, जो फसल कटाई का उत्सव है।",
        sel: true,
      },
      {
        en: "During Rongali Bihu, people wear traditional muga silk clothes and perform the Bihu dance to the beat of drums called dhol and buffalo-horn pipes called pepa.",
        hi: "रोंगाली बिहू के दौरान लोग पारंपरिक मूगा रेशमी वस्त्र पहनते हैं और ढोल तथा पेपा नामक भैंस-सींग की बाँसुरी की धुन पर बिहू नृत्य करते हैं।",
        sel: false,
      },
      {
        en: "Bihu is celebrated by people of all religions in Assam, and community feasts called bhoj are an important part of the festivities.",
        hi: "बिहू असम में सभी धर्मों के लोग मनाते हैं, और भोज नामक सामुदायिक दावतें उत्सव का महत्वपूर्ण हिस्सा हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is Pongal?",
    hiQ: "पोंगल क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Pongal is a four-day harvest festival of Tamil Nadu, celebrated in mid-January to thank the Sun God for a good harvest. The festival is named after the traditional dish of sweetened rice cooked with milk and jaggery in a new clay pot.",
        hi: "पोंगल तमिलनाडु का चार दिवसीय फसल त्योहार है, जो जनवरी के मध्य में अच्छी फसल के लिए सूर्य देव को धन्यवाद देने के लिए मनाया जाता है। इस त्योहार का नाम नए मिट्टी के बर्तन में दूध और गुड़ के साथ पकाए जाने वाले मीठे चावल के पारंपरिक व्यंजन पर पड़ा है।",
        sel: true,
      },
      {
        en: "During Pongal, homes are decorated with kolam, intricate rice-flour patterns drawn at the entrance, and cattle are honoured on the third day, called Mattu Pongal.",
        hi: "पोंगल के दौरान घरों को कोलम से सजाया जाता है — दरवाजे पर चावल के आटे से बनाए गए सुंदर पैटर्न — और तीसरे दिन, जिसे मट्टू पोंगल कहा जाता है, मवेशियों का सम्मान किया जाता है।",
        sel: false,
      },
      {
        en: "Pongal coincides with the Tamil month of Thai, which begins when the sun enters the zodiac sign of Capricorn, and it also marks the end of the winter solstice.",
        hi: "पोंगल तमिल महीने थाई की शुरुआत में आता है, जब सूर्य मकर राशि में प्रवेश करता है, और यह शीतकालीन अयनांत के अंत का भी प्रतीक है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Why is Onam celebrated?",
    hiQ: "ओणम क्यों मनाया जाता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Onam is the harvest festival of Kerala, celebrated over ten days in the Malayalam month of Chingam. It commemorates the annual homecoming of the legendary king Mahabali, under whose rule the land is believed to have been prosperous and happy.",
        hi: "ओणम केरल का फसल त्योहार है, जो मलयालम माह चिंगम में दस दिनों तक मनाया जाता है। यह महान राजा महाबली के वार्षिक घर वापसी की याद दिलाता है, जिनके शासन में भूमि समृद्ध और सुखी मानी जाती थी।",
        sel: true,
      },
      {
        en: "During Onam, flower carpets called pookalam are laid at house entrances, and the grand feast Onasadya is served, featuring more than twenty dishes on a banana leaf.",
        hi: "ओणम के दौरान घरों के प्रवेश द्वार पर पूकलम नामक फूलों की क्यारियाँ सजाई जाती हैं, और केले के पत्ते पर बीस से अधिक व्यंजनों वाला भव्य भोज ओणसाद्या परोसा जाता है।",
        sel: false,
      },
      {
        en: "Vallam Kali, the traditional snake boat race held on the Pamba river during Onam, is one of the most famous events of the festival, with the Nehru Trophy Boat Race in Alappuzha drawing huge crowds.",
        hi: "ओणम के दौरान पंपा नदी पर आयोजित पारंपरिक नौका दौड़ वल्लम काली त्योहार का सबसे प्रसिद्ध आयोजन है, और अलप्पुझा में नेहरू ट्रॉफी बोट रेस में भारी भीड़ उमड़ती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How many classical dance forms does India have?",
    hiQ: "भारत में कितने शास्त्रीय नृत्य रूप हैं?",
    type: "NUMERIC",
    passages: [
      {
        en: "The Sangeet Natak Akademi recognises eight classical dance forms of India: Bharatanatyam, Kathak, Kathakali, Kuchipudi, Odissi, Manipuri, Mohiniyattam and Sattriya.",
        hi: "संगीत नाटक अकादमी भारत के आठ शास्त्रीय नृत्य रूपों को मान्यता देती है: भरतनाट्यम, कथक, कथकली, कुचिपुड़ी, ओडिसी, मणिपुरी, मोहिनीअट्टम और सत्त्रिया।",
        sel: true,
      },
      {
        en: "Bharatanatyam originated in the temples of Tamil Nadu and is known for its precise footwork, expressive hand gestures called mudras and elaborate facial expressions.",
        hi: "भरतनाट्यम की उत्पत्ति तमिलनाडु के मंदिरों में हुई और यह अपने सटीक पद-संचालन, मुद्राएँ नामक अभिव्यंजक हस्त संकेतों और विस्तृत भाव-भंगिमाओं के लिए जाना जाता है।",
        sel: false,
      },
      {
        en: "Kathak, from northern India, developed in the courts and temples and is characterised by fast spins called chakkars, rhythmic footwork and storytelling through dance.",
        hi: "उत्तर भारत के कथक का विकास दरबारों और मंदिरों में हुआ और इसकी पहचान चक्कर नामक तेज घूर्णन, तालबद्ध पद-संचालन और नृत्य के माध्यम से कथा कहने से है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where is Bollywood located?",
    hiQ: "बॉलीवुड कहाँ स्थित है?",
    type: "LOCATION",
    passages: [
      {
        en: "Bollywood, the Hindi-language film industry of India, is based in Mumbai. The name combines Bombay with Hollywood, and the industry produces more films every year than most other film industries in the world.",
        hi: "भारत का हिंदी भाषा फिल्म उद्योग बॉलीवुड मुंबई में स्थित है। यह नाम बॉम्बे और हॉलीवुड का मेल है, और यह उद्योग हर वर्ष दुनिया के अधिकांश अन्य फिल्म उद्योगों से अधिक फिल्में बनाता है।",
        sel: true,
      },
      {
        en: "The first full-length Indian feature film, Raja Harishchandra, was made by Dadasaheb Phalke in 1913, and it is regarded as the beginning of Indian cinema.",
        hi: "भारत की पहली पूर्ण लंबाई की फीचर फिल्म राजा हरिश्चंद्र 1913 में दादासाहेब फाल्के ने बनाई थी, और इसे भारतीय सिनेमा की शुरुआत माना जाता है।",
        sel: false,
      },
      {
        en: "Film City, located in Goregaon in Mumbai, is one of the largest film studio complexes in the country, where hundreds of films and television shows are shot every year.",
        hi: "मुंबई के गोरेगांव में स्थित फिल्म सिटी देश के सबसे बड़े फिल्म स्टूडियो परिसरों में से एक है, जहाँ हर वर्ष सैकड़ों फिल्मों और टेलीविजन कार्यक्रमों की शूटिंग होती है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Who popularized the sitar globally?",
    hiQ: "सितार को विश्व स्तर पर किसने लोकप्रिय बनाया?",
    type: "PERSON",
    passages: [
      {
        en: "Pandit Ravi Shankar, born in 1920 in Varanasi, was the sitar virtuoso who popularised Indian classical music around the world. His performances at the Monterey Pop Festival in 1967 and collaborations with Beatles guitarist George Harrison introduced the sitar to Western audiences.",
        hi: "1920 में वाराणसी में जन्मे पंडित रविशंकर वह सितार वादक थे जिन्होंने भारतीय शास्त्रीय संगीत को दुनिया भर में लोकप्रिय बनाया। 1967 में मोंटेरे पॉप फेस्टिवल में उनके प्रदर्शन और बीटल्स के गिटारवादक जॉर्ज हैरिसन के साथ सहयोग ने पश्चिमी दर्शकों को सितार से परिचित कराया।",
        sel: true,
      },
      {
        en: "Ravi Shankar won four Grammy Awards during his lifetime, including the Lifetime Achievement Award, and was awarded the Bharat Ratna, India's highest civilian honour, in 1999.",
        hi: "रविशंकर ने अपने जीवनकाल में लाइफटाइम अचीवमेंट पुरस्कार सहित चार ग्रैमी पुरस्कार जीते, और 1999 में उन्हें भारत का सर्वोच्च नागरिक सम्मान भारत रत्न प्रदान किया गया।",
        sel: false,
      },
      {
        en: "The sitar is a plucked string instrument with a long hollow neck and a gourd resonator, having main strings for melody and sympathetic strings that resonate underneath.",
        hi: "सितार एक तंतु वाद्य है जिसमें लंबी खोखली गर्दन और लौकी का अनुनादक होता है, तथा इसमें मुख्य ध्वनि के लिए मुख्य तार और नीचे गूँजने वाले सहायक तार होते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is basmati rice?",
    hiQ: "बासमती चावल क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Basmati is a long-grain aromatic rice grown mainly in the Himalayan foothills of Punjab, Haryana and western Uttar Pradesh. Its name comes from the Hindi word meaning fragrant, and it is prized for its distinctive aroma and non-sticky texture.",
        hi: "बासमती एक लंबे दाने वाला सुगंधित चावल है जो मुख्य रूप से पंजाब, हरियाणा और पश्चिमी उत्तर प्रदेश की हिमालयी तराई में उगाया जाता है। इसका नाम हिंदी शब्द से आया है जिसका अर्थ है सुगंधित, और यह अपनी विशिष्ट खुशबू और अलग-अलग रहने वाले दानों के लिए मूल्यवान है।",
        sel: true,
      },
      {
        en: "Basmati rice has a geographical indication tag in India, and the country exports millions of tonnes of it every year to the Middle East, Europe and the United States.",
        hi: "बासमती चावल के पास भारत में भौगोलिक संकेत टैग है, और देश हर वर्ष लाखों टन बासमती मध्य पूर्व, यूरोप और संयुक्त राज्य अमेरिका को निर्यात करता है।",
        sel: false,
      },
      {
        en: "The characteristic aroma of basmati comes from a natural compound called 2-acetyl-1-pyrroline, and proper ageing of the rice enhances both its flavour and cooking quality.",
        hi: "बासमती की विशिष्ट सुगंध 2-एसिटिल-1-पाइरोलीन नामक प्राकृतिक यौगिक से आती है, और चावल का सही भंडारण उसके स्वाद और पकने की गुणवत्ता दोनों को बढ़ाता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is a dosa made of?",
    hiQ: "डोसा किस चीज से बनता है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "A dosa is a thin, crispy South Indian pancake made from a fermented batter of ground rice and urad dal, black gram lentils. It is usually served with sambar, a lentil stew, and coconut chutney.",
        hi: "डोसा एक पतला, कुरकुरा दक्षिण भारतीय पैनकेक है जो चावल और उड़द दाल के पिसे हुए घोल को किण्वित करके बनाया जाता है। इसे आमतौर पर दाल के स्टू सांभर और नारियल की चटनी के साथ परोसा जाता है।",
        sel: true,
      },
      {
        en: "The fermentation of the rice-dal batter, which traditionally takes place overnight, gives dosa its characteristic tangy flavour and makes it easier to digest.",
        hi: "चावल-दाल के घोल का किण्वन, जो परंपरागत रूप से रात भर होता है, डोसे को उसका विशिष्ट खट्टा स्वाद देता है और उसे पचाने में आसान बनाता है।",
        sel: false,
      },
      {
        en: "Masala dosa, filled with a spiced potato mixture, and the thicker, softer idli made from the same batter, are among the most popular breakfast items across India.",
        hi: "मसालेदार आलू की भराई वाला मसाला डोसा और उसी घोल से बनने वाला मोटा, मुलायम इडली पूरे भारत में सबसे लोकप्रिय नाश्ते की वस्तुओं में से हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How is kabaddi played?",
    hiQ: "कबड्डी कैसे खेली जाती है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Kabaddi is a contact team sport in which each team has seven players. A raider crosses into the opponent's half, tries to tag defenders and return to his own half without taking a breath, continuously chanting the word 'kabaddi' to prove it.",
        hi: "कबड्डी एक संपर्क टीम खेल है जिसमें हर टीम में सात खिलाड़ी होते हैं। एक रेडर विपक्षी टीम के पाले में जाकर रक्षकों को छूने और बिना साँस लिए अपने पाले में लौटने की कोशिश करता है, और इसके प्रमाण के रूप में लगातार 'कबड्डी' शब्द का उच्चारण करता है।",
        sel: true,
      },
      {
        en: "The Pro Kabaddi League, launched in 2014, is one of the most-watched sports leagues in India and has played a major role in reviving the game's popularity.",
        hi: "2014 में शुरू हुई प्रो कबड्डी लीग भारत की सबसे अधिक देखी जाने वाली खेल लीगों में से एक है और इसने खेल की लोकप्रियता फिर से बढ़ाने में बड़ी भूमिका निभाई है।",
        sel: false,
      },
      {
        en: "Kabaddi is an ancient sport that originated in the Indian subcontinent, and India has dominated it at the Asian Games, winning gold medals in many editions.",
        hi: "कबड्डी एक प्राचीन खेल है जिसकी उत्पत्ति भारतीय उपमहाद्वीप में हुई, और भारत ने एशियाई खेलों में इस पर अपना दबदबा बनाते हुए कई संस्करणों में स्वर्ण पदक जीते हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Where did chess originate?",
    hiQ: "शतरंज की उत्पत्ति कहाँ हुई?",
    type: "LOCATION",
    passages: [
      {
        en: "Chess originated in India, where it was known as chaturanga around the sixth century during the Gupta period. The game spread to Persia, where it became shatranj, and from there to Europe.",
        hi: "शतरंज की उत्पत्ति भारत में हुई, जहाँ इसे छठी शताब्दी के आसपास गुप्त काल में चतुरंग कहा जाता था। यह खेल फारस पहुँचकर शतरंज बना और वहाँ से यूरोप तक फैला।",
        sel: true,
      },
      {
        en: "Viswanathan Anand became the first Indian world chess champion in 2000 and went on to win the world title five times, inspiring a chess boom in India.",
        hi: "विश्वनाथन आनंद 2000 में पहले भारतीय विश्व शतरंज चैंपियन बने और उन्होंने पाँच बार विश्व खिताब जीता, जिससे भारत में शतरंज की लोकप्रियता बढ़ी।",
        sel: false,
      },
      {
        en: "The Chess Olympiad was hosted in Chennai in 2022, where the Indian team won its first medal at the event, and several Indian players have since reached the world's top rankings.",
        hi: "शतरंज ओलंपियाड 2022 में चेन्नई में आयोजित हुआ, जहाँ भारतीय टीम ने अपना पहला पदक जीता, और तब से कई भारतीय खिलाड़ी विश्व की शीर्ष रैंकिंग में पहुँच चुके हैं।",
        sel: false,
      },
    ],
  },
  {
    enQ: "Which game is considered the national game of India?",
    hiQ: "भारत का राष्ट्रीय खेल कौन सा माना जाता है?",
    type: "ENTITY",
    passages: [
      {
        en: "Field hockey is popularly considered the national game of India, though no sport officially holds that status. Hockey earned this reputation because India won eight Olympic gold medals in the sport, including a run of six consecutive golds from 1928 to 1956.",
        hi: "फील्ड हॉकी को लोकप्रिय रूप से भारत का राष्ट्रीय खेल माना जाता है, हालाँकि किसी भी खेल को आधिकारिक रूप से वह दर्जा नहीं मिला है। हॉकी को यह प्रतिष्ठा इसलिए मिली क्योंकि भारत ने इस खेल में आठ ओलंपिक स्वर्ण पदक जीते, जिनमें 1928 से 1956 तक लगातार छह स्वर्ण शामिल हैं।",
        sel: true,
      },
      {
        en: "Major Dhyan Chand, known as the Wizard of Hockey, scored more than 400 international goals and led India to three Olympic gold medals in 1928, 1932 and 1936.",
        hi: "हॉकी के जादूगर के नाम से प्रसिद्ध मेजर ध्यानचंद ने 400 से अधिक अंतर्राष्ट्रीय गोल किए और 1928, 1932 तथा 1936 में भारत को तीन ओलंपिक स्वर्ण पदक दिलाए।",
        sel: false,
      },
      {
        en: "The Indian men's hockey team won a bronze medal at the Tokyo Olympics in 2021, ending a 41-year wait for an Olympic medal in the sport.",
        hi: "भारतीय पुरुष हॉकी टीम ने 2021 के टोक्यो ओलंपिक में कांस्य पदक जीता, जिससे खेल में ओलंपिक पदक का 41 वर्षों का इंतजार समाप्त हुआ।",
        sel: false,
      },
    ],
  },
  {
    enQ: "How do vaccines work?",
    hiQ: "टीके कैसे काम करते हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "Vaccines work by training the immune system to recognise and fight a pathogen. They contain weakened or inactivated parts of a germ, which trigger the body to produce antibodies and memory cells without causing the disease, so the immune system can respond quickly if it encounters the real pathogen later.",
        hi: "टीके प्रतिरक्षा प्रणाली को रोगाणु पहचानने और उससे लड़ने का प्रशिक्षण देते हैं। इनमें रोगाणु के कमजोर या निष्क्रिय अंश होते हैं, जो बिना बीमारी किए शरीर को एंटीबॉडी और स्मृति कोशिकाएँ बनाने के लिए प्रेरित करते हैं, ताकि बाद में असली रोगाणु से सामना होने पर प्रतिरक्षा प्रणाली तुरंत प्रतिक्रिया कर सके।",
        sel: true,
      },
      {
        en: "The first vaccine was developed by Edward Jenner in 1796 against smallpox, using the related cowpox virus. Smallpox was eradicated worldwide by 1980 through vaccination.",
        hi: "पहला टीका 1796 में एडवर्ड जेनर ने चेचक के खिलाफ बनाया था, जिसमें उन्होंने संबंधित गाय चेचक के वायरस का उपयोग किया। टीकाकरण से 1980 तक दुनिया भर से चेचक का उन्मूलन हो गया।",
        sel: false,
      },
      {
        en: "India's Universal Immunization Programme, one of the largest in the world, provides vaccines against diseases such as polio, measles, tuberculosis and hepatitis to millions of children every year.",
        hi: "भारत का सार्वभौमिक टीकाकरण कार्यक्रम दुनिया के सबसे बड़े कार्यक्रमों में से एक है, जो हर वर्ष लाखों बच्चों को पोलियो, खसरा, तपेदिक और हेपेटाइटिस जैसी बीमारियों के खिलाफ टीके उपलब्ध कराता है।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What are the phases of the Moon?",
    hiQ: "चंद्रमा की कलाएँ कौन-कौन सी होती हैं?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Moon goes through eight main phases over about 29.5 days: new moon, waxing crescent, first quarter, waxing gibbous, full moon, waning gibbous, last quarter and waning crescent.",
        hi: "चंद्रमा लगभग 29.5 दिनों में आठ मुख्य कलाओं से गुजरता है: अमावस्या, बढ़ता अर्धचंद्र, पहली तिमाही, बढ़ता गिबस, पूर्णिमा, घटता गिबस, अंतिम तिमाही और घटता अर्धचंद्र।",
        sel: true,
      },
      {
        en: "The phases of the Moon occur because the Moon orbits the Earth while both orbit the Sun, so the illuminated half of the Moon that we see from Earth changes every night.",
        hi: "चंद्रमा की कलाएँ इसलिए बनती हैं क्योंकि चंद्रमा पृथ्वी की परिक्रमा करता है जबकि दोनों सूर्य की परिक्रमा करते हैं, इसलिए पृथ्वी से दिखने वाला चंद्रमा का प्रकाशित आधा भाग हर रात बदलता है।",
        sel: false,
      },
      {
        en: "During a full moon, the entire visible face of the Moon is lit, and during a new moon the Moon is between the Earth and the Sun and is not visible at night.",
        hi: "पूर्णिमा के दौरान चंद्रमा का पूरा दृश्य भाग प्रकाशित होता है, और अमावस्या के दौरान चंद्रमा पृथ्वी और सूर्य के बीच होता है और रात में दिखाई नहीं देता।",
        sel: false,
      },
    ],
  },
  {
    enQ: "What is the Sushruta Samhita?",
    hiQ: "सुश्रुत संहिता क्या है?",
    type: "DESCRIPTION",
    passages: [
      {
        en: "The Sushruta Samhita is an ancient Sanskrit text on medicine and surgery, attributed to the physician Sushruta, who lived in India around the sixth century BCE. It describes hundreds of surgical instruments and procedures, including cataract surgery and rhinoplasty.",
        hi: "सुश्रुत संहिता चिकित्सा और शल्य चिकित्सा पर एक प्राचीन संस्कृत ग्रंथ है, जिसका श्रेय चिकित्सक सुश्रुत को जाता है, जो लगभग छठी शताब्दी ईसा पूर्व भारत में रहते थे। इसमें मोतियाबिंद शल्य चिकित्सा और नाक निर्माण सहित सैकड़ों शल्य उपकरणों और प्रक्रियाओं का वर्णन है।",
        sel: true,
      },
      {
        en: "Sushruta is often called the father of surgery, and his description of plastic surgery of the nose was used by surgeons in Europe centuries later.",
        hi: "सुश्रुत को अक्सर शल्य चिकित्सा का जनक कहा जाता है, और नाक की प्लास्टिक सर्जरी के उनके वर्णन का उपयोग सदियों बाद यूरोप के शल्य चिकित्सकों ने किया।",
        sel: false,
      },
      {
        en: "The Sushruta Samhita is one of the foundational texts of Ayurveda, along with the Charaka Samhita, which deals mainly with internal medicine.",
        hi: "सुश्रुत संहिता चरक संहिता के साथ आयुर्वेद के मूल ग्रंथों में से एक है, जो मुख्य रूप से आंतरिक चिकित्सा से संबंधित है।",
        sel: false,
      },
    ],
  },
];
