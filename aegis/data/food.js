/* Project AEGIS - offline wilderness food guide.
 * A study and field reference. Wild food can kill or sicken you if identified
 * wrongly. Never eat anything unless you are 100% sure of its identity.
 * Facts checked against Wikipedia, CDC, EPA and FDA public guidance (Dec 2026). */
window.AEGIS_FOOD = {
  version: "1.0",
  disclaimer: "Never eat a wild plant, mushroom or animal unless you are 100% sure of its identity. This guide is a study aid. It cannot keep you safe on its own. When in doubt, do not eat it.",
  categories: [
    { id: "rules", name: "Start Here" },
    { id: "plants", name: "Edible Plants" },
    { id: "toxic", name: "Dangerous Plants & Look-alikes" },
    { id: "meat", name: "Fish & Game" },
    { id: "water", name: "Water" },
    { id: "preserve", name: "Preserving Food" }
  ],
  statusLabels: {
    edible: "Edible with care",
    caution: "Use caution",
    toxic: "Do not eat",
    technique: "Skill"
  },
  entries: [
    {
      id: "wild-food-rules",
      name: "The Rules of Wild Food",
      category: "rules",
      status: "technique",
      summary: "The rules that keep you alive: identify with certainty, eat only small amounts of one new food, and avoid the high-risk groups.",
      tags: ["Safety", "Read first"],
      identify: [
        "Identify the whole plant, not just one leaf or berry. Check leaves, stem, flower, fruit, smell and where it grows.",
        "Use at least two good field guides or your own trained knowledge. This app is a starting point, not a complete guide.",
        "If any feature does not match, do not eat it. 'Probably' is not good enough."
      ],
      prepare: [
        "Try one new wild food at a time, in a small amount. Wait several hours (some guides say a full day) before eating more or trying another new food.",
        "Cook most wild foods. Cooking destroys many parasites, bacteria and some plant toxins.",
        "Wash everything in clean water. Wash your hands before you eat.",
        "Keep a sample or clear photo of any plant you eat. If someone gets sick, responders can identify it."
      ],
      avoid: [
        "Do not eat wild mushrooms unless an expert has identified them in person. Mushroom poisoning is the top cause of deadly wild-food mistakes.",
        "Avoid plants with white or yellow umbrella-shaped flower clusters, unknown bulbs, milky sap, or three leaves with no thorns.",
        "Avoid every plant you cannot identify. There is no shortcut that makes this safe.",
        "Do not eat anything from sprayed fields, roadsides, industrial ground, or places where dogs and livestock go.",
        "Do not eat animals that you find dead, look sick, or behave strangely.",
        "Do not eat mouldy, slimy or bad-smelling food. When in doubt, throw it out."
      ],
      note: "If you think someone has eaten a poisonous plant or mushroom, call poison control or emergency services at once. Do not wait for symptoms.",
      wiki: "foraging"
    },
    {
      id: "no-edibility-test",
      name: "There Is No Safe 'Edibility Test'",
      category: "rules",
      status: "technique",
      summary: "Old survival books describe a taste-and-wait test. Do not use it. It can kill you or cause organ damage hours later.",
      tags: ["Safety", "Myth"],
      identify: [
        "The so-called universal edibility test tells you to fast, rub a plant on your skin, nibble a small piece and wait. It does not work.",
        "Poison hemlock, water hemlock, death cap mushrooms, autumn crocus and many others can cause organ failure or death in small amounts, or after a delay of 6 to 24 hours.",
        "Some dangerous plants do not hurt in the mouth. They can taste mild or even pleasant.",
        "Rashes from rubbed plants can occur. Some plant sap causes severe burns in sunlight."
      ],
      avoid: [
        "Do not apply this test to mushrooms, bulbs, white-umbrella flowers, red or white berries, or plants with milky sap.",
        "Do not 'detox' by drinking oil, salt water or charcoal unless poison control tells you to.",
        "Do not eat a mixed salad of wild plants. If you react, you will not know which plant caused it."
      ],
      prepare: [
        "Use positive identification instead. Learn a small number of easy, common plants well.",
        "For plants with a deadly look-alike (for example, ramps or wild carrot), learn the look-alike's features first.",
        "When lost and hungry, water and shelter come first. Most people can go days without food safely."
      ],
      note: "Fasting for a while is far safer than testing unknown plants. Look for safe water and shelter before you look for calories.",
      wiki: "foraging"
    },
    {
      id: "clean-cook-store",
      name: "Clean, Cook and Store",
      category: "rules",
      status: "technique",
      summary: "Most wild-food illness comes from germs and parasites, not from poison. Clean hands, safe water and thorough cooking prevent it.",
      tags: ["Food safety", "Cooking"],
      identify: [
        "Food poisoning from wild food is often caused by bacteria such as Salmonella, Campylobacter and E. coli, or by parasites such as Giardia and Trichinella.",
        "Signs: nausea, vomiting, stomach cramps, diarrhoea, fever. They can start hours to days after eating."
      ],
      prepare: [
        "Wash hands with soap and safe water, or with clean ash and water, before handling food and after using the toilet.",
        "Cook wild fish until the flesh is opaque and flakes easily: 63 C (145 F).",
        "Cook whole cuts of wild meat to 63 C (145 F) with a 3-minute rest; ground meat to 71 C (160 F); birds and poultry to 74 C (165 F).",
        "Boil, filter or disinfect drinking water before you use it to wash food or dishes.",
        "Keep raw meat away from cooked food and clean water. Use separate knives or wash them well.",
        "Do not leave cooked food out for more than 2 hours (1 hour if it is hotter than 32 C or 90 F). Cool leftovers fast and reheat until steaming hot.",
        "Wash dishes with hot soapy water or clean water and sand or ash, then rinse with safe water and let them dry in the sun."
      ],
      avoid: [
        "Do not eat raw freshwater fish or raw wild meat. Parasites and bacteria are common.",
        "Do not eat shellfish you found yourself unless you know local rules and it came from clean water. Shellfish can carry toxins that cooking does not remove.",
        "Do not eat warm-weather fish kills, fish with sores or strange behaviour, or fish floating dead."
      ],
      note: "Wild animals that are very lean, especially rabbits and hares, can cause 'rabbit starvation' (protein poisoning) if that is all you eat. Add fat from other foods.",
      wiki: "foodborne-illness"
    },
    {
      id: "dandelion",
      name: "Dandelion",
      latin: "Taraxacum officinale",
      category: "plants",
      status: "edible",
      summary: "A very common plant of lawns and meadows. Leaves, flowers and roots are all edible.",
      tags: ["Leaves", "Flowers", "Roots"],
      identify: [
        "Leaves grow in a ring from one taproot. They are long, deeply toothed and point back toward the root.",
        "One bright yellow flower head sits at the top of each single, hollow, leafless stem.",
        "Stems have a bitter white milky sap when broken.",
        "The old flower turns into a round white seed puffball."
      ],
      edible: "Young leaves (raw or cooked), yellow flower heads, and roots.",
      prepare: [
        "Wash well. Eat young leaves in salad, or blanch them for 1 to 2 minutes to cut bitterness.",
        "Cook older leaves like spinach or add to soups.",
        "Flowers can be eaten raw, fried as fritters, or dried for tea.",
        "Roast the cleaned roots until dark brown, then grind and brew as a caffeine-free coffee substitute, or boil them as a vegetable."
      ],
      avoid: [
        "Look-alikes: cat's ear has hairy, less jagged leaves and branched flower stems. Other yellow daisies may be harmless but bitter. Wait for the single hollow flower stem.",
        "Do not pick from lawns treated with weedkiller or from busy roadsides.",
        "People who are allergic to ragweed, daisies or chrysanthemums may react to dandelion."
      ],
      note: "The white sap can stain hands. Bitter flavour is normal, especially in older leaves.",
      wiki: "taraxacum"
    },
    {
      id: "cattail",
      name: "Cattail",
      latin: "Typha species",
      category: "plants",
      status: "edible",
      summary: "A tall wetland plant with a brown sausage-shaped seed head. Many parts are edible and it grows in dense stands.",
      tags: ["Wetland", "Shoots", "Roots", "Pollen"],
      identify: [
        "Grows in shallow water, ditches, ponds and marshes.",
        "Long, flat, strap-like leaves rise from the base.",
        "A tall round stem carries a brown, sausage-shaped flower spike near the top.",
        "Young shoots are white and green at the base and are wrapped inside the outer leaves."
      ],
      edible: "Young shoots, immature green flower spikes, yellow pollen, and starchy rhizomes (roots).",
      prepare: [
        "Pull the young shoots, peel off the muddy outer layers, and wash. Eat raw or boil for a few minutes.",
        "Before the spike turns brown, boil it for 5 to 10 minutes and eat it like corn on the cob (the stem is woody).",
        "Shake yellow pollen into a bag, sift out insects and debris, and use it as flour in flatbread or porridge.",
        "Dig roots, wash them, and boil or peel and pound them in water to release starch. Let the starch settle, then pour off the water and cook the paste."
      ],
      avoid: [
        "Only take cattail from clean water. Do not use water with farm runoff, sewage, or blue-green algae blooms.",
        "Do not eat the mature brown fluffy seed head.",
        "Never eat a young shoot unless you can confirm it comes from a cattail clump. Poisonous iris grows in similar wet places. Iris leaves are flat fans with a bad smell; cattails have a brown seed head.",
        "Some people are allergic to cattail pollen."
      ],
      note: "The brown seed head is the safest way to confirm the plant. Find the mature head first, then take shoots from the same clump.",
      wiki: "typha"
    },
    {
      id: "broadleaf-plantain",
      name: "Broadleaf Plantain",
      latin: "Plantago major",
      category: "plants",
      status: "edible",
      summary: "A low weed with oval, strongly ribbed leaves. Young leaves are edible, and the seeds can be cooked like a grain.",
      tags: ["Leaves", "Seeds"],
      identify: [
        "Leaves grow in a low rosette close to the ground.",
        "Each leaf is oval with a smooth or slightly wavy edge and 3 to 7 strong parallel ribs.",
        "A thin leafless stalk rises from the centre with tiny white flowers, later a long spike of small seeds.",
        "Often grows in lawns, paths and packed ground."
      ],
      edible: "Young leaves (raw or cooked) and mature seeds.",
      prepare: [
        "Wash leaves. Eat small young leaves raw in salad, or boil them like spinach. Older leaves are tough and stringy.",
        "Pick seed stalks when the seeds are dry and brown. Rub the seeds out, winnow off the chaff, and cook as porridge or grind into flour."
      ],
      avoid: [
        "Do not pick from sprayed lawns, roadsides, or places dogs use.",
        "Before the flower stalk appears, plantain leaves can be confused with foxglove seedlings. Foxglove leaves are larger, soft and hairy, with netted veins, and foxglove is deadly. Wait for the flower stalk or avoid rosettes that do not clearly look like plantain.",
        "Plantain is also used as a first aid leaf for small skin grazes. Keep it clean, and do not rely on it for serious wounds."
      ],
      note: "Plantain is not the banana-like fruit. The name comes from the same word root as 'plant'.",
      wiki: "plantago-major"
    },
    {
      id: "clover",
      name: "Clover",
      latin: "Trifolium species",
      category: "plants",
      status: "caution",
      summary: "Red and white clover flowers and young leaves are edible in small amounts. They are easy to recognise.",
      tags: ["Flowers", "Leaves", "Small amounts"],
      identify: [
        "Leaves are made of three oval leaflets with fine teeth, often with a pale V-shaped mark.",
        "Red clover has a rounded pink-purple flower head. White clover has a round white flower head with a little green centre.",
        "Creeping or upright plants in lawns, fields and meadows."
      ],
      edible: "Flower heads and young leaves, in small amounts.",
      prepare: [
        "Wash flowers and rinse. Eat raw, add to salads, or dry for tea.",
        "Cook mature leaves by boiling or steaming.",
        "Use small amounts at first."
      ],
      avoid: [
        "Do not eat large amounts of raw clover at once. It can cause gas and bloating.",
        "Do not eat mouldy clover. Mouldy sweet clover can contain a substance that harms the liver.",
        "Do not pick from sprayed areas, fields treated with manure, or places used by dogs.",
        "People with peanut, soybean or other legume allergies may react to clover."
      ],
      note: "Clover is a legume, related to beans, peas, peanuts and alfalfa. It adds nitrogen to the soil.",
      wiki: "clover"
    },
    {
      id: "stinging-nettle",
      name: "Stinging Nettle",
      latin: "Urtica dioica",
      category: "plants",
      status: "caution",
      summary: "A common plant with stinging hairs. Once cooked or dried, the young leaves are safe and very nutritious.",
      tags: ["Leaves", "Cook only"],
      identify: [
        "Leaves come in opposite pairs, are oval to heart-shaped and have toothed edges.",
        "Fine stinging hairs cover the leaves and stems. Touching them causes a burning rash.",
        "The stem is square in cross-section.",
        "Small greenish flower clusters hang in strings from the leaf joints."
      ],
      edible: "Young leaf tips and shoots, cooked or dried.",
      prepare: [
        "Wear gloves and long sleeves. Take only the top few leaves and tips of young plants in spring.",
        "Boil or steam for 5 to 10 minutes. Cooking destroys the sting completely.",
        "Eat like spinach, in soup, or with other greens.",
        "Dry leaves for tea. The sting disappears when dry."
      ],
      avoid: [
        "Do not eat raw. Do not eat old, dark-green leaves in summer: they can be gritty and may irritate the kidneys.",
        "Do not eat plants from sprayed ground, roadsides, or places where dogs urinate.",
        "Do not grow or gather it in places where livestock eat it in large amounts. It can poison animals in huge doses.",
        "Wash the rash with soap and cool water if you get stung. Do not rub it."
      ],
      note: "A nettle sting is painful but not dangerous. Dock leaves are often found nearby, but they do not work as well as a cool wet cloth.",
      wiki: "urtica-dioica"
    },
    {
      id: "blackberry",
      name: "Blackberry / Bramble",
      latin: "Rubus fruticosus group",
      category: "plants",
      status: "edible",
      summary: "Thorny bushes with white or pale pink flowers and black, bead-like berries in late summer and autumn.",
      tags: ["Fruit", "Leaves"],
      identify: [
        "Stems are woody, arching and usually covered in thorns.",
        "Leaves are compound, usually with 3 to 5 serrated leaflets.",
        "Flowers have 5 white to pale pink petals and many stamens.",
        "Berries start green, turn red, then dark purple-black. A ripe berry is made of many small bead-like segments and comes off the stem with a little core."
      ],
      edible: "Ripe fruit raw or cooked. Young leaves can be dried and fermented for tea.",
      prepare: [
        "Pick only fully black, soft berries. Wash and eat raw, or cook into jam, sauce or fruit leather.",
        "Harvest into a container, not a plastic bag, so berries do not crush.",
        "For tea, pick young leaves, dry them in the shade, then crumble and steep in hot water."
      ],
      avoid: [
        "Unripe red berries are sour and can cause stomach upset.",
        "Do not pick near busy roads, sprayed land, or places where dogs go.",
        "Do not confuse bramble with poison ivy. Poison ivy has three leaflets, no thorns, and white waxy berries. Brambles have thorns and black berries.",
        "In bear country, watch for bears near berry patches. Make noise as you walk and do not camp in a patch."
      ],
      note: "Blackberry fruit is high in fibre. Eating a large amount at once can cause constipation or stomach cramps.",
      wiki: "rubus"
    },
    {
      id: "lambs-quarters",
      name: "Lamb's Quarters",
      latin: "Chenopodium album",
      category: "plants",
      status: "caution",
      summary: "A common garden and field weed with diamond-shaped leaves and a white powdery coating on new growth. Cook it like spinach.",
      tags: ["Leaves", "Seeds", "Cook first"],
      identify: [
        "Upright plant, usually 0.3 to 1 m tall.",
        "Leaves are diamond to oval, toothed or wavy, with a white powdery coat on the newest leaves.",
        "Tiny green flower clusters sit in spikes at the top of the plant.",
        "Leaves and plant may have a faint white mealy look."
      ],
      edible: "Young leaves and shoot tips (cooked), and the seeds (cooked like a grain).",
      prepare: [
        "Wash and boil or steam for 5 to 10 minutes. Eat like spinach.",
        "Small young leaves can be eaten raw, but cooking is safer.",
        "Collect ripe seed stalks when the seeds are dark. Rub the seeds off, winnow the chaff, and cook as porridge or grind into flour."
      ],
      avoid: [
        "Cook it and eat in moderation. It contains oxalates, which can harm the kidneys in very large amounts or in people with kidney stones or gout.",
        "It takes up nitrates from manure and fertilizers. Do not gather it from heavily fertilised or polluted ground.",
        "Do not confuse it with nightshades. Black nightshade has white star-shaped flowers and black berries. Do not eat a plant with those features.",
        "Do not eat large amounts of raw leaves."
      ],
      note: "Lamb's quarters is close to quinoa and spinach. The seeds are related to quinoa and are used as food in some regions.",
      wiki: "chenopodium-album"
    },
    {
      id: "purslane",
      name: "Purslane",
      latin: "Portulaca oleracea",
      category: "plants",
      status: "edible",
      summary: "A low, spreading succulent with thick reddish stems, paddle-shaped leaves and a sour, fresh taste.",
      tags: ["Leaves", "Stems", "Raw or cooked"],
      identify: [
        "Low, mat-forming plant in warm, bare or disturbed soil.",
        "Leaves are thick and succulent, paddle- or spoon-shaped with rounded tips.",
        "Stems are smooth, often red or pink, and lie along the ground.",
        "Small yellow flowers with 5 petals appear in the leaf joints.",
        "Broken stems give clear juice, not milky white sap."
      ],
      edible: "Leaves and stems, raw or cooked.",
      prepare: [
        "Wash and chop into salads, or cook briefly like spinach. It has a slightly sour taste and a slippery texture.",
        "Add to soups and stews near the end of cooking.",
        "Eat in normal food amounts. It is high in oxalates."
      ],
      avoid: [
        "Do not confuse purslane with spotted spurge (Euphorbia maculata) or other spurges, which have milky white sap and are not edible. If the sap is white, do not eat it.",
        "Do not pick from sprayed lawns, driveways, or areas with animal waste.",
        "People with kidney stones or gout should limit it because of oxalates."
      ],
      note: "Purslane is a close relative of ornamental moss rose and is rich in omega-3 fatty acids.",
      wiki: "portulaca-oleracea"
    },
    {
      id: "wild-blueberry",
      name: "Wild Blueberry / Bilberry",
      latin: "Vaccinium species",
      category: "plants",
      status: "edible",
      summary: "Low shrubs with small blue-black berries that have a dusty bloom and a little crown at the tip.",
      tags: ["Fruit", "Shrub"],
      identify: [
        "Low shrubs or small bushes with oval, pointed leaves.",
        "Small white or pink bell-shaped flowers in spring.",
        "Berries are round, blue to dark purple-black, with a pale waxy 'bloom' and a small star-shaped crown at the tip.",
        "The flesh inside is pale green to purple, not bright red."
      ],
      edible: "Ripe berries, raw or cooked.",
      prepare: [
        "Pick only fully ripe berries. Wash and eat raw, dry them, or cook into jam or sauce.",
        "For drying, spread berries on a cloth in sun or near gentle heat until shrivelled and leathery."
      ],
      avoid: [
        "Do not eat berries you cannot identify. Red or white berries on unknown bushes may be toxic. Bittersweet nightshade has bright red berries and is poisonous.",
        "Do not pick berries from sprayed areas or roadsides.",
        "Watch for bears in berry patches in wild country."
      ],
      note: "Blueberries and bilberries are closely related. Both are edible when ripe.",
      wiki: "vaccinium"
    },
    {
      id: "wild-strawberry",
      name: "Wild Strawberry",
      latin: "Fragaria vesca",
      category: "plants",
      status: "edible",
      summary: "A low woodland and meadow plant with three-part leaves, white flowers and small red berries that hang from the plant.",
      tags: ["Fruit", "Leaves"],
      identify: [
        "Leaves grow in threes, each leaflet toothed and oval.",
        "White flowers with 5 petals and a yellow centre appear in spring.",
        "The small red fruit hangs down from the plant and is dotted with tiny seeds that sit on the surface.",
        "The flesh is white inside and smells sweet and fruity."
      ],
      edible: "Ripe fruit raw; young leaves dried for tea.",
      prepare: [
        "Pick ripe red fruit and rinse gently. Eat raw or add to other foods.",
        "Dry the young leaves in shade, then crumble and steep in hot water for tea."
      ],
      avoid: [
        "Mock strawberry (Potentilla indica) has yellow flowers and a dry, tasteless red fruit. It is not poisonous, but do not confuse it with wild strawberry.",
        "Learn poison ivy: three leaflets, no fruit like a strawberry, often shiny, and white berries in clusters. If in doubt, do not eat.",
        "Do not pick from sprayed land or places dogs use."
      ],
      note: "Fragaria vesca is the ancestor of many garden strawberries. The fruit is small but full of flavour.",
      wiki: "fragaria-vesca"
    },
    {
      id: "pine",
      name: "Pine Nuts & Pine Needle Tea",
      latin: "Pinus species",
      category: "plants",
      status: "caution",
      summary: "Pine nuts from certain pines are edible, and needles from true pines make a vitamin C tea. Beware of yew, which looks similar and is deadly.",
      tags: ["Nuts", "Tea", "Evergreen"],
      identify: [
        "True pines have needle leaves in bundles of 2 to 5, wrapped together at the base.",
        "They carry woody cones, and some species (pinyon and stone pines) have large, edible seeds inside the cones.",
        "Pine needle tea comes from true pines only. The needles smell strongly of pine when crushed."
      ],
      edible: "Pine nuts from ripe cones; needles in tea, in moderation.",
      prepare: [
        "Collect ripe cones before they open fully. Dry them until they open, then shake out the nuts. Shell them and eat raw or roasted.",
        "For tea, rinse a small handful of clean pine needles, chop them, and steep in hot (not boiling hard) water for 5 to 10 minutes. Drink in moderation.",
        "Do not drink large amounts of pine needle tea every day."
      ],
      avoid: [
        "Never use yew. Yew needles are flat, dark green and grow singly along the twig, not in bundles. Yew has red cup-like berries. Every part except the red flesh is deadly to humans.",
        "Do not use needles from Norfolk Island pine or other look-alike 'pines'. They are not true pines.",
        "Pregnant women should avoid pine needle tea in large amounts. Some pines (such as Ponderosa) can cause miscarriage in cattle and should not be used for tea while pregnant.",
        "Some people get a bitter taste in the mouth for days after eating pine nuts. It is annoying but not dangerous."
      ],
      note: "Pine needle tea has vitamin C, but it is not a meal. There is little food value in the needles.",
      wiki: "pine-nut"
    },
    {
      id: "acorns",
      name: "Acorns (Oak)",
      latin: "Quercus species",
      category: "plants",
      status: "caution",
      summary: "Acorns are rich in food energy but full of bitter tannins. They are edible only after the tannins are soaked out and the meal is cooked.",
      tags: ["Nuts", "Process first"],
      identify: [
        "Acorns are the nuts of oak trees. They sit in a scaly cup.",
        "Oak leaves are lobed. White oaks have rounded lobes. Red oaks have pointed lobes with small bristles.",
        "Oak bark is grey-brown and often rough and furrowed."
      ],
      edible: "Acorn meal or kernels, after removing shells and leaching out tannins. Only from oak trees.",
      prepare: [
        "Shell the acorns and discard any that are mouldy, soft or have worm holes.",
        "Chop or grind the kernels. Put the meal in a cloth bag or jar and soak it in water, changing the water often, for 2 to 5 days. The water will turn brown and bitter.",
        "Taste a small bit. It should be mild, not sharply bitter. Keep soaking if it is bitter.",
        "Dry the meal and cook it: porridge, pancakes or flatbread. Mix with other flour if you have it."
      ],
      avoid: [
        "Do not eat raw acorns. The tannins can cause stomach upset and harm the kidneys and liver in large amounts.",
        "Do not eat green or mouldy acorns.",
        "Do not confuse oak with other trees that have different nuts. Confirm the acorn and the oak leaf together."
      ],
      note: "Acorn meal is traditional food in many cultures. The process takes time and plenty of water, so plan ahead.",
      wiki: "acorn"
    },
    {
      id: "wood-sorrel",
      name: "Wood Sorrel",
      latin: "Oxalis species",
      category: "plants",
      status: "caution",
      summary: "A low plant with three heart-shaped leaflets and a tangy, sour taste. Eat it only as a small snack, not a meal.",
      tags: ["Leaves", "Small amounts"],
      identify: [
        "Each leaf has three heart-shaped leaflets that fold together at night or in dull weather.",
        "Small 5-petal flowers, usually pale pink, yellow or white, appear in spring and summer.",
        "Leaves have a clear, sharp, sour taste.",
        "A low plant in woods, lawns and gardens."
      ],
      edible: "Leaves and flowers in very small amounts, as a sour snack or flavouring.",
      prepare: [
        "Wash and eat a few leaves or flowers raw. Add a few to salads.",
        "Use only as a flavouring. Do not make a big salad or tea from it."
      ],
      avoid: [
        "It is high in oxalic acid, which can harm the kidneys in large amounts. People with kidney stones, kidney disease, gout or arthritis should avoid it.",
        "Do not confuse it with clover. Clover leaflets are oval, not heart-shaped, and do not taste sharp and sour.",
        "Do not pick from sprayed areas."
      ],
      note: "The sour taste comes from oxalic acid, the same substance that gives rhubarb leaves their danger. Small amounts are fine for most people.",
      wiki: "oxalis"
    },
    {
      id: "violet",
      name: "Wild Violet",
      latin: "Viola species",
      category: "plants",
      status: "edible",
      summary: "Low spring flowers with 5 petals. The flowers and young leaves are edible and can decorate a salad.",
      tags: ["Flowers", "Leaves"],
      identify: [
        "Flowers have 5 petals: two upper petals, two side petals and one lower petal with a small spur behind it.",
        "Colors are usually purple, blue, white or yellow.",
        "Leaves are heart-shaped or oval with scalloped edges, mostly from the base of the plant.",
        "Low plants in lawns, verges and open woods."
      ],
      edible: "Flowers and young leaves, raw or cooked.",
      prepare: [
        "Wash flowers and add to salads, or use them to decorate food.",
        "Cook young leaves like spinach, or eat a few raw in salad.",
        "You can make violet syrup by steeping flowers in hot water, but it needs a lot of sugar."
      ],
      avoid: [
        "Do not confuse with other purple or blue flowers. Check the 5-petal shape with the lower petal spur.",
        "Do not pick African violets or greenhouse plants for food.",
        "Do not pick from sprayed lawns or roadsides.",
        "People allergic to related plants may react. Try a small amount first."
      ],
      note: "Violets are a traditional spring edible. They are small and do not give much energy.",
      wiki: "viola-plant"
    },
    {
      id: "ramps",
      name: "Ramps / Wild Leek",
      latin: "Allium tricoccum",
      category: "plants",
      status: "caution",
      summary: "A spring woodland onion with a strong garlic-onion smell. Deadly look-alikes do not smell of onion, so the smell test is essential.",
      tags: ["Leaves", "Bulb", "Onion smell"],
      identify: [
        "In spring, each plant sends up 2 or 3 broad, smooth, oval leaves.",
        "The lower stem or bulb is often purplish-red.",
        "Crush a small piece of leaf. It must smell strongly of onion or garlic.",
        "Grows in damp deciduous woodland, often in large patches."
      ],
      edible: "Leaves and bulbs, used like onion or garlic in small amounts.",
      prepare: [
        "Wash and chop. Use raw in small amounts, or cook in soups, eggs and stews.",
        "Harvest sustainably: cut one leaf per plant above ground and leave the bulb to regrow. In many places ramps grow slowly and are over-harvested. Check local rules.",
        "Pickle the bulbs if you have extra."
      ],
      avoid: [
        "Deadly look-alikes: autumn crocus, lily of the valley and false hellebore. They do not smell of onion. Never eat a plant unless it has a clear onion smell.",
        "The smell test does not work for people with a blocked nose or COVID-19. If you cannot smell, do not harvest ramps at all.",
        "Do not harvest every plant in a patch. Take only a few leaves from a large, healthy patch."
      ],
      note: "Ramps are a prized spring food, but the whole plant is often dug up and killed. Taking leaves only keeps the patch alive.",
      wiki: "allium-tricoccum"
    },
    {
      id: "wild-mushrooms",
      name: "Wild Mushrooms: High Risk",
      category: "toxic",
      status: "toxic",
      summary: "Mushrooms are the most dangerous wild food. One wrong bite can be fatal, and symptoms can start a day later. Only eat mushrooms identified in person by an expert.",
      tags: ["Mushrooms", "High risk"],
      identify: [
        "Many edible mushrooms have deadly look-alikes that grow in the same place and season and look almost the same.",
        "The deadly Amanita group has white gills, a ring on the stem, and a cup at the base, often hidden in soil. Death cap is yellow-green to olive; destroying angels are white.",
        "Do not use apps, photos or this guide alone to identify a mushroom for eating. Expert mushroom identification takes training and often a spore print."
      ],
      avoid: [
        "Do not eat any mushroom from the wild unless a local expert has identified it in person.",
        "Do not let children or pets eat wild mushrooms.",
        "Do not eat a mushroom with white gills, a ring on the stem, or a cup at the base.",
        "Do not 'test' a mushroom by cooking it. Some toxins are not destroyed by heat.",
        "Do not eat a mixed batch. One bad mushroom can poison the whole meal."
      ],
      prepare: [
        "If you are lost and hungry, leave mushrooms alone. They are not worth the risk.",
        "If someone may have eaten a poisonous mushroom, call poison control or emergency services at once, even if they feel fine. Take a photo of the mushroom and any leftover pieces."
      ],
      note: "Most mushroom poisoning deaths are from Amanita species. Symptoms often start 6 to 24 hours after eating and can seem to improve before the liver fails.",
      wiki: "mushroom-poisoning"
    },
    {
      id: "poison-hemlock",
      name: "Poison Hemlock",
      latin: "Conium maculatum",
      category: "toxic",
      status: "toxic",
      summary: "A tall plant with white umbrella-shaped flower clusters, fern-like leaves and purple spots on the stem. All parts are deadly poisonous.",
      tags: ["Deadly", "White umbels", "Carrot family"],
      identify: [
        "Usually 1 to 2.5 m (3 to 8 ft) tall.",
        "Stems are smooth, hollow and marked with purple or reddish blotches.",
        "Leaves are finely divided, like parsley or fern, and not hairy.",
        "Small white flowers grow in umbrella-shaped clusters at the ends of stems.",
        "A foul, musty, mouse-like smell when crushed."
      ],
      avoid: [
        "Never eat any part. It can be confused with wild carrot (Queen Anne's lace), wild parsnip, parsley and other edible carrot-family plants.",
        "Wild carrot has a hairy, unspotted stem and a single dark purple flower in the centre of its cluster. Do not rely on this rule alone; if you are not sure, do not eat it.",
        "Do not handle it if you can avoid it. Wash skin and hands with soap and water after any contact. Sap in the eyes is dangerous."
      ],
      prepare: [
        "This plant is poison. There is no safe way to prepare it.",
        "If someone has eaten it, call poison control or emergency services at once. Signs include drooling, vomiting, weakness, slow pulse, confusion, seizures and trouble breathing."
      ],
      note: "Poison hemlock is in the carrot family. The rule for beginners: never eat a wild plant with white umbrella flowers.",
      wiki: "conium-maculatum"
    },
    {
      id: "water-hemlock",
      name: "Water Hemlock",
      latin: "Cicuta species",
      category: "toxic",
      status: "toxic",
      summary: "A wetland plant with white umbrella flowers and thick roots. It may be the most violently toxic plant in North America. A small bite can kill.",
      tags: ["Deadly", "Wetland", "White umbels"],
      identify: [
        "Grows in wet meadows, ditches, stream banks and marshes.",
        "Leaves are divided two or three times into narrow, toothed leaflets.",
        "Small white flowers form umbrella-shaped clusters.",
        "The roots are thick and clustered, with hollow chambers inside. The stem may be hollow and purplish at the base."
      ],
      avoid: [
        "Never eat any part, and never dig the roots. It can be mistaken for edible wetland plants or for wild celery or parsnip.",
        "Do not eat any plant with white umbrella flowers that grows in or near water.",
        "Keep children and pets away from it."
      ],
      prepare: [
        "There is no safe way to prepare it.",
        "If someone has eaten it, call emergency services at once. Signs can start within 15 to 60 minutes: nausea, vomiting, seizures, confusion, and stoppage of breathing."
      ],
      note: "Water hemlock is not the same as poison hemlock, but both are deadly members of the carrot family.",
      wiki: "cicuta"
    },
    {
      id: "deadly-nightshade",
      name: "Deadly Nightshade",
      latin: "Atropa belladonna",
      category: "toxic",
      status: "toxic",
      summary: "A bushy plant with dull purple bell flowers and shiny black berries. All parts are poisonous, and the berries can look like edible fruit.",
      tags: ["Deadly", "Black berries", "Nightshade"],
      identify: [
        "Bush about 0.5 to 1.5 m tall with dull green, oval, un-toothed leaves.",
        "Leaves often come in pairs: one large leaf and one smaller leaf.",
        "Flowers are bell-shaped, dull purple with a greenish base.",
        "Berries are round, shiny black, about the size of a cherry, with a persistent green star-shaped calyx at the top. They taste sweet."
      ],
      avoid: [
        "Never eat the berries, leaves or any part. The sweet taste makes them dangerous to children.",
        "Do not confuse with blueberries or black cherries. Blueberries have a crown at the tip and grow on shrubs with different leaves; cherries have a stone inside and grow on trees.",
        "Bittersweet nightshade (Solanum dulcamara) has red berries and is also poisonous. Avoid all unknown red or black berries."
      ],
      prepare: [
        "There is no safe way to prepare it.",
        "If someone has eaten it, call poison control or emergency services at once. Signs include large pupils, dry mouth, fast heartbeat, fever, confusion, hallucinations, seizures and trouble breathing."
      ],
      note: "This plant is in the nightshade family, along with tomatoes and potatoes, but it is far more toxic than either.",
      wiki: "atropa-bella-donna"
    },
    {
      id: "monkshood",
      name: "Monkshood / Wolfsbane",
      latin: "Aconitum species",
      category: "toxic",
      status: "toxic",
      summary: "A tall plant with hooded purple-blue flowers. Every part is extremely poisonous, and the toxin can be absorbed through the skin.",
      tags: ["Deadly", "Purple flowers", "Skin hazard"],
      identify: [
        "Upright stems with glossy, deeply divided leaves.",
        "Flowers are deep blue or purple and shaped like a helmet or monk's hood, on a tall spike.",
        "Found in mountain meadows and sometimes in gardens as an ornamental."
      ],
      avoid: [
        "Never eat any part. Do not handle it with bare hands; wear gloves if you must move it.",
        "Do not confuse it with edible flowers such as violets or with herbs. The hooded flower shape is unique.",
        "Keep children and pets away from garden monkshood."
      ],
      prepare: [
        "There is no safe way to prepare it.",
        "If someone has eaten it or has numb skin after handling it, call emergency services at once. Signs include tingling, numbness, vomiting, irregular heartbeat, paralysis and breathing failure."
      ],
      note: "Monkshood contains aconitine, a powerful heart and nerve poison. Even small amounts can kill.",
      wiki: "aconitum"
    },
    {
      id: "giant-hogweed",
      name: "Giant Hogweed",
      latin: "Heracleum mantegazzianum",
      category: "toxic",
      status: "toxic",
      summary: "A huge parsley-family plant with white flower heads. Its sap causes severe sun burns and blisters. Do not touch it without protection.",
      tags: ["Skin hazard", "Burns", "Carrot family"],
      identify: [
        "Very tall, up to 4 to 5 m (13 to 16 ft) in flower.",
        "Leaves are enormous, up to 1.5 m (5 ft) across and deeply lobed.",
        "Stems are thick, green with purple blotches, and covered in coarse white hairs.",
        "White flower heads are large umbrella clusters up to 50 cm (20 in) across."
      ],
      avoid: [
        "Do not touch, cut, weed or brush against it. The clear sap reacts with sunlight to cause painful, long-lasting burns.",
        "Do not eat any part. It is not food.",
        "If sap gets on your skin, wash at once with soap and cool water, then keep the area out of sunlight for at least 48 hours. If it gets in your eyes, flush with water and get medical help at once.",
        "Look-alikes: native cow parsnip is smaller and also causes skin burns. Treat both with respect."
      ],
      prepare: [
        "Control it only with gloves, long sleeves, eye protection and advice from local authorities. Sap on tools, clothes or pets can also burn skin."
      ],
      note: "Burns often appear a day or two after contact, with redness, blisters and dark scars that can last for months.",
      wiki: "heracleum-mantegazzianum"
    },
    {
      id: "poison-ivy",
      name: "Poison Ivy, Oak & Sumac",
      latin: "Toxicodendron species",
      category: "toxic",
      status: "toxic",
      summary: "Leaves of three, let it be. Contact with the oily sap causes an itchy, blistering rash. Burning the plant is very dangerous.",
      tags: ["Skin rash", "Leaves of three", "Do not burn"],
      identify: [
        "Poison ivy: three pointed or lobed leaflets, with the middle leaflet on a longer stalk. It can be a low plant, a vine or a shrub. Berries are white and waxy in clusters.",
        "Poison oak: three leaflets with lobed edges that look like oak leaves. It grows as a shrub, usually in the western US.",
        "Poison sumac: a woody shrub in wet areas with 7 to 13 pointed leaflets in pairs along the stem, and clusters of white berries.",
        "All three turn bright red or orange in autumn."
      ],
      avoid: [
        "Do not touch any part, and do not eat any part.",
        "Do not burn poison ivy, oak or sumac. Smoke can swell the airways and badly injure the lungs. Call emergency services for breathing trouble after smoke exposure.",
        "The oil sticks to clothes, shoes, tools, pets and camping gear. Wash those items with soap and water if they may have touched the plant.",
        "Do not confuse brambles with poison ivy. Brambles have thorns and black berries; poison ivy has no thorns and white berries."
      ],
      prepare: [
        "If skin touches the plant, wash with soap and cool water as soon as you can, ideally within 30 minutes. Rinse under running water. Wash under the fingernails.",
        "Wash blisters and rash gently. Do not scratch. Cool compresses and calamine lotion can help the itch.",
        "Get medical help for a rash on the face or genitals, pus or fever, or a severe reaction."
      ],
      note: "The rash is caused by an oil called urushiol. Fluid from blisters does not spread the rash, but oil on fingers and clothes can.",
      wiki: "toxicodendron-radicans"
    },
    {
      id: "amanita",
      name: "Death Cap & Destroying Angel",
      latin: "Amanita phalloides, A. virosa group",
      category: "toxic",
      status: "toxic",
      summary: "The most deadly mushrooms in temperate forests. White gills, a ring on the stem and a cup at the base. Even one bite can destroy the liver.",
      tags: ["Deadly", "Mushrooms", "White gills"],
      identify: [
        "Death cap: cap 5 to 15 cm, yellow-green, olive or bronze, often with pale patches; gills white; stem with a hanging ring and a cup (volva) at the base.",
        "Destroying angels: similar, but pure white.",
        "Young Death caps look like edible paddy-straw mushrooms or button mushrooms.",
        "Older caps may spread flat and lose their colour pattern. The white gills and the cup at the base are key signs."
      ],
      avoid: [
        "Never eat any mushroom with white gills, a ring on the stem, or a cup at the base.",
        "Never eat a mushroom unless an expert has identified it in person. Do not trust a phone photo or app for a meal.",
        "After heavy rain, Death caps can crack and look like other mushrooms. Do not pick and eat unknown mushrooms."
      ],
      prepare: [
        "There is no safe way to prepare it. Cooking and drying do not destroy the toxin.",
        "If someone may have eaten one, call poison control or emergency services at once, even if they feel well. Symptoms often start 8 to 12 hours later: severe vomiting, stomach pain and diarrhoea. These can seem to improve before liver failure starts. Get the person to a hospital."
      ],
      note: "One Death cap can contain enough toxin to kill an adult. Most fatal mushroom poisonings in Europe and North America involve this group.",
      wiki: "amanita-phalloides"
    },
    {
      id: "false-morel",
      name: "False Morel",
      latin: "Gyromitra esculenta",
      category: "toxic",
      status: "toxic",
      summary: "A spring mushroom with a brown, brain-like cap. It contains a toxin that can cause seizures and liver damage. Do not eat it.",
      tags: ["Deadly", "Mushrooms", "Spring"],
      identify: [
        "Cap is 3 to 10 cm, brown to reddish-brown, wrinkled and folded like a brain, not pitted like a honeycomb.",
        "Stem is pale and often thick or twisted.",
        "Grows in spring in conifer forests and sandy soil.",
        "True morels have a cap pitted like a honeycomb, not wrinkled like a brain."
      ],
      avoid: [
        "Do not eat it. Fumes from cooking can also make you sick. Do not boil it indoors.",
        "Some people say parboiling makes it safe. That does not make it safe for everyone, and the toxin can build up in the body over several meals.",
        "Do not confuse with true morels. If the cap looks like a brain, leave it."
      ],
      prepare: [
        "There is no safe home preparation.",
        "If someone has eaten it, call poison control or emergency services. Signs include vomiting, headache, dizziness, seizures, and liver or kidney damage."
      ],
      note: "The toxin in false morels is related to rocket fuel. It is a serious poison, not a 'beginner mushroom'.",
      wiki: "gyromitra-esculenta"
    },
    {
      id: "yew",
      name: "Yew",
      latin: "Taxus species",
      category: "toxic",
      status: "toxic",
      summary: "An evergreen shrub or tree with flat dark-green needles and red cup-shaped berries. Every part except the red flesh is deadly to humans.",
      tags: ["Deadly", "Evergreen", "Beware with pine tea"],
      identify: [
        "Evergreen shrub or tree, often planted in gardens and parks.",
        "Needles are flat, dark green, single, and grow in two rows along the twig. They do not come in bundles like pine needles.",
        "Berries look like small red cups with a single seed inside.",
        "Twigs stay green and flexible."
      ],
      avoid: [
        "Never eat the needles, bark, seeds or any part. The red flesh is the only part without toxin, but the seed inside it is deadly, so avoid it.",
        "Never use yew needles for tea. They are often confused with pine needles.",
        "Keep children and pets away from yew bushes. Chewed branches and clippings are also dangerous."
      ],
      prepare: [
        "There is no safe way to prepare it.",
        "If someone has eaten yew, call emergency services at once. It can cause sudden heart failure. Signs include dizziness, muscle weakness, trembling, slow heartbeat, seizures and unconsciousness."
      ],
      note: "Yew is used to make a cancer medicine, but the raw plant is extremely toxic. Do not use any home remedy from it.",
      wiki: "taxus"
    },
    {
      id: "fishing",
      name: "Fishing for Food",
      latin: "Freshwater and coastal fish",
      category: "meat",
      status: "technique",
      summary: "Fish are one of the best wild foods: rich in protein and fat. You need simple gear, local rules and safe cooking.",
      tags: ["Fish", "Protein", "Cook well"],
      identify: [
        "Fish gather where food collects: near rocks, fallen trees, undercut banks, weed beds and deep pools.",
        "Early morning and evening are often the best times. Fish also bite before storms.",
        "Look for rises, ripples and jumping insects. Match your bait to what the fish are eating.",
        "Do not eat fish that are floating dead, have sores, or look unusual."
      ],
      prepare: [
        "A basic kit: hook, fishing line, sinkers, a float, and bait such as worms, insects, small pieces of food or shiny lures. A stick, a tin can and line can work in an emergency.",
        "Check local fishing rules and licences. In a true survival emergency, food comes first, but follow the law when you can.",
        "Land the fish, then kill it quickly with a hard blow to the head. Bleed it by cutting the gills, gut it, and keep it cool.",
        "Cook fish until the flesh is opaque and flakes easily, 63 C (145 F). Boil, grill, bake or fry. Do not eat raw freshwater fish.",
        "Smoke or dry extra fish if you have the time and fuel. See the preserving entries."
      ],
      avoid: [
        "Do not eat raw or undercooked freshwater fish. Parasites and bacteria are common.",
        "Do not eat shellfish you found unless you know local rules and it is from clean, approved water. Shellfish can carry toxins that heat does not destroy.",
        "Do not eat fish livers or organs from unknown species in large amounts. Some contain toxins.",
        "Do not eat pufferfish or other fish with unusual features unless an expert has prepared them.",
        "Do not leave fish in the sun. Spoiled fish smells bad, feels slimy and has soft flesh."
      ],
      note: "Fish can carry tapeworms and other parasites. Cooking to 63 C (145 F) or freezing safely for long enough kills them.",
      wiki: "fishing"
    },
    {
      id: "game-hunting",
      name: "Hunting & Game Meat",
      latin: "Deer, rabbits, birds and other game",
      category: "meat",
      status: "technique",
      summary: "Game is rich food but needs skill, a licence and careful handling. Only take healthy animals, cool the meat fast and cook it well.",
      tags: ["Meat", "Protein", "Cook well"],
      identify: [
        "Hunting needs a method that is legal where you are and a clean, quick kill. Trapping and shooting both have rules.",
        "A gun or bow is not the only option. Snares, deadfalls and throwing sticks are used in survival situations, but they take practice and are often regulated.",
        "Look for healthy animals. Avoid any animal that is lame, has patches of missing hair, looks thin or acts strangely. It may be sick.",
        "Wear gloves when field dressing. Some diseases, such as tularemia and rabies, can pass to people."
      ],
      prepare: [
        "Field dress the animal as soon as possible. Remove the guts carefully, keep them away from the meat, and keep the carcass clean.",
        "Cool the meat fast. Hang it in shade and airflow, and skin it. Heat spoils meat quickly.",
        "Cut off damaged or bloody parts. Wash your hands, knife and surface with soap and safe water.",
        "Cook wild meat thoroughly: whole cuts to 63 C (145 F) with a 3-minute rest; ground meat to 71 C (160 F); birds to 74 C (165 F).",
        "Rabbits and small game are very lean. If you eat only lean meat for many days, you can get 'rabbit starvation'. Add fat from other foods."
      ],
      avoid: [
        "Do not eat the liver or organs of predators or unknown animals in large amounts. They can contain dangerous levels of vitamin A and other toxins.",
        "Do not eat animals you find dead. They may have died from disease, poison or spoilage.",
        "Do not eat meat that smells rotten, feels slimy or has green patches. When in doubt, throw it out.",
        "Do not eat bear meat, walrus or other wild meat raw. Parasites such as Trichinella can be killed only by proper cooking.",
        "Do not break local hunting laws when you are not in danger."
      ],
      note: "A single large animal gives a lot of meat, but only if you can cool, preserve and carry it. Plan how to store it before you hunt.",
      wiki: "game-hunting"
    },
    {
      id: "trapping",
      name: "Trapping & Snares",
      latin: "Small game",
      category: "meat",
      status: "technique",
      summary: "Snares and simple traps can catch small animals when you have no other tool. They take practice, and they are regulated in most places.",
      tags: ["Small game", "Skill", "Rules"],
      identify: [
        "Look for animal runways: worn paths, tunnels in grass, droppings, chewed plants and tracks.",
        "Set traps along a runway or at a natural funnel such as a gap between rocks or logs.",
        "Small game includes rabbits, hares, squirrels and some birds. Learn the local rules before you set anything."
      ],
      prepare: [
        "A simple snare: a strong wire or cord loop, about the size of a small fist, set so that an animal's head passes through. Tie the other end firmly to a stake or tree. Place the bottom of the loop a hand's width above the ground on a runway.",
        "Use a drag or a springy sapling for larger animals. Keep the snare anchored so the animal cannot escape.",
        "Check traps often, at least twice a day. Never leave a trapped animal for long.",
        "Kill trapped animals quickly and humanely. Wear gloves. Cook the meat thoroughly, as for all wild game."
      ],
      avoid: [
        "Do not set traps where people, pets or livestock walk. Mark or remember their exact positions.",
        "Do not touch trapped animals with bare hands. They can carry fleas, ticks and disease.",
        "Do not eat an animal that was already dead or looks sick when you find it.",
        "Do not use trapping when local law forbids it, unless you are in real danger and have no other choice."
      ],
      note: "Trapping is not a quick fix. It works best for people who have practised it before. Check local rules and seasons.",
      wiki: "trapping"
    },
    {
      id: "insects",
      name: "Insects as Food",
      latin: "Edible insects",
      category: "meat",
      status: "caution",
      summary: "Insects are real food: high in protein and fat. Always cook them, and avoid kinds that sting, bite, smell bad or carry disease.",
      tags: ["Protein", "Cook first", "Caution"],
      identify: [
        "Common safe choices in many regions: grasshoppers, crickets, locusts, termites, ants, mealworms and many aquatic insect larvae.",
        "Avoid brightly coloured insects, hairy caterpillars, insects with a strong warning smell, and anything that stings or bites.",
        "Avoid ticks, flies, mosquitoes, spiders, scorpions and centipedes.",
        "Avoid insects from sprayed fields, roadsides, rubbish heaps or animal waste."
      ],
      prepare: [
        "Collect into a clean container. Remove wings, legs and hard shells if you like.",
        "Cook or dry them thoroughly. Boiling, roasting or frying kills germs and parasites. Do not eat raw insects.",
        "Roasted crickets or grasshoppers can be ground into a protein-rich flour.",
        "Some people are allergic to shellfish and may also react to insects. Try a tiny amount first if you have allergies."
      ],
      avoid: [
        "Do not eat insects that are already dead when you find them. They may have died from poison or disease.",
        "Do not eat raw insects.",
        "Do not eat insects that have been in contact with pesticides or mould.",
        "Do not confuse a tick or a bee with food. Remove ticks from your skin carefully and safely."
      ],
      note: "Insects are not a replacement for a balanced diet, but they are a reliable source of food in many parts of the world.",
      wiki: "insects-as-food"
    },
    {
      id: "find-water",
      name: "Find Water",
      latin: "Field skills",
      category: "water",
      status: "technique",
      summary: "Water comes first. Look for springs, streams, rain and dew. Never drink seawater or raw untreated water when you can treat it.",
      tags: ["Water", "Priority"],
      identify: [
        "A healthy adult needs about 2 to 4 litres of water a day, more in heat or during hard work. Thirst, dark urine, dry mouth, headache and dizziness are warning signs of dehydration.",
        "The best sources are springs, clean-moving streams, and rain. Water flowing underground through rock or sand is often clearer and safer than a muddy surface pool.",
        "Look for green vegetation, frogs and birds. Animals often make trails that lead to water. Listen for running water.",
        "In cold places, melt snow or ice before drinking. Eating snow lowers your body temperature.",
        "Rain can be caught in a clean tarp, poncho or big leaves. Cloth tied around a tree or grass can collect morning dew that you wring out.",
        "During the day, a solar still can make a little water from damp ground or plants. It is slow and not enough for a person."
      ],
      avoid: [
        "Do not drink seawater, urine, blood, alcohol or raw sap. They make you more dehydrated or sick.",
        "Do not drink from water with dead animals, blue-green algae, chemical smells or farm runoff.",
        "Do not assume clear water is safe. Clear water can still carry Giardia, Cryptosporidium, bacteria and viruses.",
        "Do not eat unknown plants or cacti for their water. Some are toxic."
      ],
      prepare: [
        "Let muddy water settle, then filter it through a clean cloth, bandana or coffee filter before treating it.",
        "Treat all wild water: boil, filter, disinfect with chemicals or use UV light. If in doubt, boil.",
        "Carry water in clean bottles. Refill every chance you get.",
        "Do not ration water so hard that you become dehydrated. Drink when you are thirsty, and treat more water as soon as you can."
      ],
      note: "In hot weather, rest in shade during the day and travel in the cooler hours. Avoid alcohol. Drink before you feel very thirsty.",
      wiki: "water-purification"
    },
    {
      id: "boiling-water",
      name: "Boiling Water",
      latin: "Treatment",
      category: "water",
      status: "technique",
      summary: "Boiling is the most reliable way to kill germs in water. Bring clear water to a rolling boil for 1 minute, or 3 minutes above 6,500 ft (2,000 m).",
      tags: ["Water", "Best method"],
      identify: [
        "Boiling kills bacteria, viruses and parasites, including Giardia and Cryptosporidium.",
        "It does not remove chemicals, fuel, pesticides, salt or heavy metals. If the water smells like fuel or chemicals, find another source."
      ],
      prepare: [
        "First let muddy water settle, or filter it through a clean cloth.",
        "Bring it to a full, rolling boil. Keep it boiling for 1 minute. At elevations above 2,000 m (6,500 ft), boil for 3 minutes.",
        "Let it cool with a lid on. Store it in clean covered containers.",
        "To improve the flat taste, pour it between two clean containers a few times, or add a small pinch of salt per litre.",
        "Use a pot with a lid to save fuel. You can also pasteurise water by heating it to 65 C (149 F) for several minutes, but a rolling boil is easier to confirm."
      ],
      avoid: [
        "Do not assume boiling removes chemical pollution.",
        "Do not drink from the pot while it is hot. Let it cool.",
        "Do not add ice made from untreated water.",
        "Do not use a plastic bottle to boil water."
      ],
      note: "Boiling uses fuel. Plan how much fuel you have, or use a filter or chemical treatment when boiling is not possible.",
      wiki: "water-purification"
    },
    {
      id: "filters",
      name: "Water Filters",
      latin: "Treatment",
      category: "water",
      status: "technique",
      summary: "Filters remove parasites and many bacteria, but most do not remove viruses. Check the pore size and backflush the filter.",
      tags: ["Water", "Gear"],
      identify: [
        "Filters work by pushing water through tiny pores. They remove protozoa such as Giardia and Cryptosporidium and many bacteria.",
        "Viruses are much smaller than bacteria. Most filters do not remove them. A 'purifier' or a filter rated to remove viruses is different.",
        "Look for an absolute pore size of 0.2 micron or smaller for bacteria, and 1 micron or smaller for protozoa. Hollow-fibre filters are common."
      ],
      prepare: [
        "Pre-filter cloudy water through a cloth to keep the filter from clogging.",
        "Follow the maker's instructions. Backflush or clean the filter when the flow slows.",
        "After filtering, add a chemical treatment or boil if the water may contain viruses, such as near human waste or in warm lowland areas.",
        "Store the filter where it cannot freeze. Ice can break the fibres and ruin the filter.",
        "Carry a backup method, such as boiling or tablets."
      ],
      avoid: [
        "Do not rely on a filter alone for virus protection unless it is rated for viruses.",
        "Do not let a filter freeze. Ice can break the fibres and ruin the filter.",
        "Do not drink the first litre from a new or dirty filter without cleaning it as the maker says.",
        "Do not use a filter to remove chemicals or salt."
      ],
      note: "A dirty filter can still pass germs if it is cracked, frozen or not sealed. Test it and carry a backup.",
      wiki: "water-filter"
    },
    {
      id: "chemical-sunlight",
      name: "Chemical Treatment & Sunlight (SODIS)",
      latin: "Treatment",
      category: "water",
      status: "technique",
      summary: "When you cannot boil, chlorine bleach, chlorine dioxide or iodine can disinfect clear water, and strong sunlight can kill germs in clear plastic bottles.",
      tags: ["Water", "Backup method"],
      identify: [
        "These methods work best on clear water. Cloudy or cold water needs more chemical or more time. Filter or settle it first.",
        "Only use plain, unscented household chlorine bleach. Never use colour-safe, scented or 'splashless' bleach, or bleach with added cleaners.",
        "Chlorine and iodine work less well against Cryptosporidium. Chlorine dioxide tablets work against it if used correctly."
      ],
      prepare: [
        "Bleach (5% to 9% sodium hypochlorite): add 2 drops (0.1 mL) per 1 litre or quart. For 1 gallon, add 8 drops (about 0.5 mL). Stir, cover, and wait 30 minutes. For cloudy, coloured or very cold water, use double the amount. It should smell faintly of chlorine; if not, repeat the dose and wait 15 more minutes.",
        "Follow the label on chlorine dioxide tablets, iodine tablets or other water-treatment products. Iodine tincture: 5 drops of 2% tincture per litre, or 10 drops if cloudy, then wait 30 minutes.",
        "Do not use iodine if you are pregnant, have thyroid problems or are allergic to iodine. Do not use iodine for more than a few weeks.",
        "SODIS (solar disinfection): fill clear plastic bottles of 0.3 to 2 litres with clear water, shake to add air, and lay them in strong sunlight for 6 hours. If the sky is very cloudy, leave them for 2 days. Water must be clear enough to read newspaper print through the bottle.",
        "Store the treated water in clean, covered containers."
      ],
      avoid: [
        "Do not use bleach that has added fragrance, colour or cleaners. Do not use pool chlorine or industrial chemicals unless a product is made for drinking water and you follow its label.",
        "Do not drink water treated with more than the listed amount.",
        "Do not use chemical treatment as the only method when the water is cloudy or may have viruses, if you can boil instead.",
        "Do not use SODIS with glass, cloudy plastic or coloured bottles."
      ],
      note: "Boiling is better than chemicals when you have fuel. Chemical treatment is a good backup and is light to carry.",
      wiki: "water-purification"
    },
    {
      id: "drying",
      name: "Drying Food",
      latin: "Preservation",
      category: "preserve",
      status: "technique",
      summary: "Drying removes water so that meat, fish, fruit and plants last much longer. Thin pieces, dry air, sun or gentle smoke, and keep it dry.",
      tags: ["Preserve", "Sun", "Fire"],
      identify: [
        "Drying works best in low humidity, with warmth and moving air. In wet or cold weather, dry food near a small smoky fire or in a warm shelter.",
        "Food is ready when it is leathery or brittle and has no soft, moist spots."
      ],
      prepare: [
        "Cut meat or fish into thin strips no thicker than 1 cm (about 1/2 in), along the grain. Lean meat dries best.",
        "For extra safety, cook meat or fish first, or boil it briefly. Season with salt if you have it.",
        "Hang strips on clean sticks, a rack or a line in sun and wind, or over a low smoky fire. Turn them now and then.",
        "Dry fruit in halves or slices on a clean rack in the sun. Dry leafy plants by hanging bundles in shade.",
        "Store dried food in clean, dry containers or cloth bags in a cool, dry, dark place. Keep it away from animals.",
        "When in doubt, cook dried meat again before eating. Boil it in water or add it to soup."
      ],
      avoid: [
        "Do not dry meat in the sun if the weather is cool, damp or cloudy for long. It may spoil before it dries.",
        "Do not leave food where flies can land on it. Cover it with light cloth.",
        "Do not eat dried food that is mouldy, slimy or smells bad.",
        "Do not dry fatty meat for long storage. Fat goes rancid. Cut off fat and render it separately if needed."
      ],
      note: "Dried food is light to carry and keeps for weeks or months if it stays dry. Protect it from mice and moisture.",
      wiki: "food-drying"
    },
    {
      id: "smoking",
      name: "Smoking Food",
      latin: "Preservation",
      category: "preserve",
      status: "technique",
      summary: "Smoke helps dry and flavour food, but smoke alone does not make meat or fish safe. Combine it with heat, drying and salt.",
      tags: ["Preserve", "Fire"],
      identify: [
        "A simple smoker: a small fire with green wood and leafy branches makes cool, thick smoke. A cloth or hide draped over a rack traps the smoke.",
        "Hot smoking cooks the food as well as smoking it. Cold smoking does not cook and is risky without salt and expert skill."
      ],
      prepare: [
        "Prepare thin strips of cooked or salted meat or fish.",
        "Hang the strips well above a small fire so they get smoke and gentle heat, not flames. Keep the fire low and smoky.",
        "Turn the strips and keep the smoke going for several hours until the food is dry and leathery.",
        "Use only safe wood. Avoid oleander, yew and other poisonous plants. Do not use treated lumber or painted wood.",
        "Store smoked food in a cool, dry place and eat it within a few days unless it is also thoroughly dried or salted. Cook it again before eating if unsure."
      ],
      avoid: [
        "Do not rely on smoke alone to preserve meat. It can stay moist inside and grow bacteria.",
        "Do not use resinous softwoods in large amounts. They make bitter, dark smoke. Hardwoods are better.",
        "Do not breathe smoke for hours in a closed shelter. Smoke harms the lungs.",
        "Do not eat smoked food that looks or smells spoiled."
      ],
      note: "In many places, smoked fish and meat is a traditional food, but modern food safety advice says to use both smoke and salt or drying and to cook before eating.",
      wiki: "smoking-cooking"
    },
    {
      id: "salting-caching",
      name: "Salting, Fat Storage & Caching",
      latin: "Preservation",
      category: "preserve",
      status: "technique",
      summary: "Salt pulls water out of food and slows spoilage. Rendered fat and cool caches help store energy. Keep everything dry and away from animals.",
      tags: ["Preserve", "Salt", "Cache"],
      identify: [
        "Salt is a mineral. You can find rock salt in some dry areas, or make salt by boiling down seawater in a pot. Do not use salt substitutes or de-icing salt for food.",
        "Rendered fat: melt clean fat from meat slowly, strain it, and pour it into a clean container. It sets firm when cool."
      ],
      prepare: [
        "Salting: rub dry salt into thin strips of meat or fish, or layer them in clean cloth or a container with salt between the layers. Use plenty of salt. Keep it cool and dry. Rinse before eating or cooking.",
        "You can also soak food in strong salt water (brine) for several hours, then dry or smoke it.",
        "Rendered fat: cook clean fat over low heat, strain out bits, pour into clean jars, and seal. Store in a cool, dark place. Use it within a few weeks to a month.",
        "Caching: store extra food in a cool, dry, shaded spot, in sealed containers or a bag hung from a branch. Mark the spot. In bear country, hang food at least 3 to 4 m (10 to 13 ft) high and 1.5 m (5 ft) from the tree trunk, or use an approved bear canister.",
        "If you bury a cache, use a dry container and note the location. Do not bury food in areas with bears or other animals that dig."
      ],
      avoid: [
        "Do not use road salt, rock salt with grit, or salt with anti-caking additives for food unless it is labelled food grade.",
        "Do not bury food in a bear area. Bears have a strong sense of smell and will dig it up.",
        "Do not store food in your tent in bear or animal country. Keep it away from where you sleep.",
        "Do not eat salty food without water. It makes you thirstier."
      ],
      note: "Salt and fat are also valuable for cooking and taste. Salt poisoning is possible if you eat far too much salt without water.",
      wiki: "salting-food"
    }
  ]
};
