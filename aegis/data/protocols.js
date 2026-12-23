/* Project AEGIS - emergency first aid protocols and emergency numbers.
 * Written for this offline build from widely used first aid guidance
 * (AHA 2025, ERC 2025, Red Cross, NHS/CDC public guidance). Plain text only.
 * Not a substitute for certified training or advice from emergency dispatchers. */
window.AEGIS_PROTOCOLS = {
  version: "1.0",
  reviewed: "2026-12",
  disclaimer: "These guides are for study and quick reference. They do not replace certified first aid training or instructions from emergency dispatchers. When in doubt, call your local emergency number.",
  numbers: [
    { region: "United States", emergency: "911", poison: "1-800-222-1222", note: "Poison Help is free and 24/7." },
    { region: "Canada", emergency: "911", poison: "Local poison centre", note: "Poison centre numbers differ by province. Find yours on your phone or local health website." },
    { region: "United Kingdom", emergency: "999 or 112", poison: "NHS 111", note: "112 works on any phone. Use 111 for urgent medical advice that is not an emergency." },
    { region: "European Union", emergency: "112", poison: "Local poison centre", note: "112 is free across the EU. Poison centre numbers differ by country." },
    { region: "Australia", emergency: "000", poison: "13 11 26", note: "112 also works from mobile phones. Poisons Information Centre is 24/7." },
    { region: "New Zealand", emergency: "111", poison: "0800 764 766", note: "Poisons Centre is 24/7." },
    { region: "Mexico", emergency: "911", poison: "Local poison centre", note: "911 covers police, fire and ambulance in most areas." },
    { region: "Brazil", emergency: "192 (ambulance), 193 (fire), 190 (police)", poison: "Local poison centre", note: "SAMU ambulance is 192." },
    { region: "India", emergency: "112", poison: "Local poison centre", note: "112 is the all-in-one emergency number. Ambulance: 108." },
    { region: "Japan", emergency: "119 (fire, ambulance), 110 (police)", poison: "Local poison centre", note: "119 for fire and ambulance." }
  ],
  protocols: [
    {
      id: "cpr-adult",
      title: "Adult CPR & AED",
      short: "CPR & AED",
      group: "Resuscitation",
      severity: "critical",
      summary: "Use when an adult is unresponsive and not breathing normally. Gasps are not normal breathing.",
      call: "Call your local emergency number now. Ask someone to bring an AED (defibrillator). Use the speaker phone.",
      match: ["cpr", "not breathing", "cardiac arrest", "no pulse", "heart stopped", "unresponsive", "aed", "defibrillator", "resuscitation"],
      steps: [
        { h: "Check safety and response", d: "Make sure the area is safe for you. Tap the person's shoulders and shout, 'Are you OK?'" },
        { h: "Call for help and get an AED", d: "Call your local emergency number. Put it on speaker. Ask someone to fetch an AED if one is nearby." },
        { h: "Check breathing for up to 10 seconds", d: "Look at the chest. Occasional gasps or slow, noisy breaths are not normal breathing. If trained, you may also check the pulse for no more than 10 seconds." },
        { h: "Start chest compressions", d: "Put the heel of one hand on the centre of the chest (lower half of the breastbone). Put the other hand on top and interlock your fingers. Keep your arms straight and shoulders over your hands. Push down 5 to 6 cm (2 to 2.4 in) at 100 to 120 pushes per minute. Let the chest rise fully after each push. Do not lean on the chest." },
        { h: "Give 30 pushes, then 2 breaths", d: "If you are trained and willing, tilt the head back, lift the chin, and give 2 rescue breaths. Each breath takes about 1 second and should make the chest rise. Then return to compressions at once. If you cannot or will not give breaths, keep doing compressions only, without stopping." },
        { h: "Use the AED as soon as it arrives", d: "Turn it on and follow its voice prompts. Bare the chest and attach the pads as the picture shows: upper right chest and lower left side. Keep everyone clear during analysis and delivery of a shock. After the shock, or if no shock is advised, start compressions again immediately." },
        { h: "Keep going", d: "Continue 30 compressions to 2 breaths (or compressions only) until the person wakes and breathes normally, trained help takes over, an AED tells you to stand clear, or you are too tired to continue. Switch rescuers every 2 minutes if you can, with as little pause as possible." }
      ],
      dont: [
        "Do not delay compressions to look for a pulse unless you are trained.",
        "Do not stop because the person gasps or jerks. These can be normal signs during CPR.",
        "Do not be afraid to push hard and fast. Rib fractures can happen, but survival comes first.",
        "Do not give up until help arrives or you are exhausted."
      ],
      note: "Hands-only CPR (continuous compressions) is a good option for untrained or unwilling rescuers. It is better than doing nothing.",
      wiki: ["cardiopulmonary-resuscitation", "automated-external-defibrillator", "basic-life-support"]
    },
    {
      id: "cpr-child-infant",
      title: "Child & Infant CPR",
      short: "Child / infant CPR",
      group: "Resuscitation",
      severity: "critical",
      summary: "CPR for a child from 1 year to puberty, or an infant under 1 year, who is unresponsive and not breathing normally.",
      call: "Shout for help. Call your local emergency number. If you are alone with no phone nearby and the collapse was not witnessed, do 2 minutes of CPR first, then call while still doing compressions if possible.",
      match: ["child cpr", "infant cpr", "baby cpr", "baby not breathing", "child not breathing", "infant not breathing", "cpr child", "cpr infant", "baby choking"],
      steps: [
        { h: "Check safety and response", d: "Tap the child or the sole of the infant's foot and shout. Look for normal breathing for up to 10 seconds." },
        { h: "Give 2 rescue breaths first", d: "Open the airway with a head tilt and chin lift. Give 2 small breaths, each about 1 second, until you see the chest rise. If the chest does not rise, re-check the head position and try again." },
        { h: "Start 30 chest compressions", d: "Child: push on the lower half of the breastbone with one or two hands, down about one third of the chest depth (about 5 cm or 2 in). Infant: use two fingers on the centre of the chest just below the nipple line, down about 4 cm (1.5 in). Push at 100 to 120 per minute. Let the chest rise fully." },
        { h: "Continue 30 compressions to 2 breaths", d: "Give 2 rescue breaths after every 30 compressions. If you cannot give breaths, do continuous compressions." },
        { h: "Use an AED", d: "Attach an AED as soon as one arrives. Use child pads or the child setting if available. If not, use the adult pads and settings. Follow the prompts and resume compressions at once." },
        { h: "Continue until help takes over", d: "Keep going until the child breathes normally, wakes up, trained help takes over, or you are too tired to continue. If the child starts breathing but stays unresponsive, place them in the recovery position and keep checking breathing." }
      ],
      dont: [
        "Do not use abdominal thrusts on an infant.",
        "Do not press on the soft tip of the infant's breastbone.",
        "Do not stop to search the mouth unless you can see an object."
      ],
      note: "The exact order can depend on the cause: for a sudden collapse, call first, then start CPR. For a child pulled from water, give 5 initial rescue breaths if trained. Always follow the dispatcher's instructions.",
      wiki: ["cardiopulmonary-resuscitation", "basic-life-support", "drowning"]
    },
    {
      id: "choking-adult-child",
      title: "Choking: Adult or Child Over 1 Year",
      short: "Choking (adult / child)",
      group: "Resuscitation",
      severity: "critical",
      summary: "Use when someone cannot speak, cough or breathe, or has a silent cough. A strong cough means the airway is still open.",
      call: "Call your local emergency number if the blockage is severe, if it does not clear, or if the person becomes unresponsive.",
      match: ["choking", "choked", "something stuck in throat", "cannot breathe", "can't breathe", "food stuck", "heimlich", "airway blocked"],
      steps: [
        { h: "Ask: 'Are you choking?'", d: "If the person can cough strongly, speak, or breathe, encourage them to keep coughing. Stay with them and watch. Do not hit them on the back yet." },
        { h: "Give 5 back blows", d: "Stand behind and to the side. Support the chest with one arm. Lean the person forward so the upper body is low. Hit firmly between the shoulder blades 5 times with the heel of your other hand. Check after each blow." },
        { h: "Give 5 abdominal thrusts", d: "Stand behind the person and wrap your arms around the waist. Make a fist with one hand and place it just above the navel, well below the breastbone. Grasp the fist with the other hand. Pull sharply inward and upward 5 times. Check after each thrust." },
        { h: "Repeat until it clears", d: "Alternate 5 back blows and 5 abdominal thrusts until the object comes out or the person can breathe, cough or speak." },
        { h: "Use chest thrusts for some people", d: "For a person who is pregnant or has a very large abdomen, wrap your arms around the chest instead. Place the fist on the centre of the breastbone and give 5 backward chest thrusts." },
        { h: "If the person becomes unresponsive", d: "Lower them to the floor. Call your emergency number if not done yet. Start CPR with 30 compressions and 2 breaths. Before each set of breaths, look in the mouth. Remove an object only if you can see it." },
        { h: "Get checked after the rescue", d: "Anyone who received abdominal thrusts or chest thrusts should see a doctor, even if they feel fine. Thrusts can cause internal injury." }
      ],
      dont: [
        "Do not put your fingers into the mouth if you cannot see the object.",
        "Do not give water or food to someone who is still choking.",
        "Do not use abdominal thrusts on an infant."
      ],
      note: "If you are alone and choking: call emergency if you can, then give yourself abdominal thrusts or press your upper belly sharply against the back of a chair.",
      wiki: ["choking", "cardiopulmonary-resuscitation"]
    },
    {
      id: "choking-infant",
      title: "Choking: Infant Under 1 Year",
      short: "Choking (infant)",
      group: "Resuscitation",
      severity: "critical",
      summary: "Use when a baby cannot cry, cough or breathe. A strong cry or cough means the airway is still open.",
      call: "Shout for help and call your local emergency number. If you are alone, start rescue steps first and call as soon as you can, ideally on speaker phone.",
      match: ["infant choking", "baby choking", "choking baby", "choking infant", "baby cannot breathe", "baby can't breathe", "baby not breathing"],
      steps: [
        { h: "If the baby cries or coughs strongly", d: "Do not slap the back yet. Let the baby cough. Stay with them and watch. If the cough becomes weak or stops, start the steps below." },
        { h: "Give 5 back blows", d: "Sit down and lay the baby face down along your forearm or thigh, supporting the jaw and head with your fingers. Keep the head lower than the chest. Give up to 5 firm blows between the shoulder blades with the heel of your free hand. Check after each blow." },
        { h: "Give 5 chest thrusts", d: "Turn the baby face up along your forearm, with the head still lower than the chest. Support the head and neck. Place two fingers on the centre of the chest just below the nipple line. Give up to 5 quick downward thrusts about 4 cm (1.5 in) deep. Check after each thrust." },
        { h: "Repeat 5 back blows and 5 chest thrusts", d: "Continue the cycle until the object comes out or the baby starts to cry or breathe." },
        { h: "If the baby becomes unresponsive", d: "Call your emergency number if not done yet. Start infant CPR: give 2 small breaths, then 30 chest compressions with two fingers, then 2 breaths. Repeat 30 to 2. Look in the mouth before breaths and remove an object only if you can see it." }
      ],
      dont: [
        "Do not use abdominal thrusts on a baby.",
        "Do not hold the baby upside down by the ankles or shake them.",
        "Do not do a blind finger sweep of the mouth."
      ],
      note: "Get every baby who needed back blows or chest thrusts checked by a doctor.",
      wiki: ["choking", "cardiopulmonary-resuscitation"]
    },
    {
      id: "bleeding",
      title: "Severe Bleeding & Tourniquet",
      short: "Severe bleeding",
      group: "Bleeding & Shock",
      severity: "critical",
      summary: "Use for bleeding that is heavy, spurting, or does not stop with simple pressure.",
      call: "Call your local emergency number for severe or uncontrolled bleeding, or if the person looks pale, confused or weak.",
      match: ["bleeding", "heavy bleeding", "blood loss", "cut", "wound", "tourniquet", "hemorrhage", "bleeding won't stop", "gash"],
      steps: [
        { h: "Make the scene safe", d: "Protect yourself with gloves or a plastic bag if you can. Move the person away from danger. Call your emergency number." },
        { h: "Apply firm direct pressure", d: "Press a clean cloth, gauze or clothing directly on the wound. Use both hands and lean your weight into it. Keep pressing without checking every few seconds." },
        { h: "Do not remove soaked dressings", d: "If blood soaks through, add another cloth on top and press harder. Removing the first layer can pull off a clot." },
        { h: "Pack deep wounds on limbs", d: "For a deep wound on an arm or leg, push gauze or a clean cloth firmly into the wound and keep pressure on it. Hemostatic gauze is best if available." },
        { h: "Use a tourniquet for life-threatening limb bleeding", d: "If bleeding from an arm or leg is heavy and does not stop, place a commercial tourniquet 5 to 7 cm (2 to 3 in) above the wound, not over a joint. Pull it tight and turn the windlass until bleeding stops. It will hurt. Record the time. If you have no tourniquet, use a wide strong band with a windlass. Improvised tourniquets often fail, so use one only if nothing else works." },
        { h: "Leave the tourniquet in place", d: "Do not loosen or remove it once bleeding is controlled. Keep it visible and tell the responders the time it was applied." },
        { h: "Treat for shock and monitor", d: "Lay the person flat, keep them warm, and check breathing. If they become unresponsive and are not breathing normally, start CPR." },
        { h: "Embedded objects", d: "Do not pull out a knife, stick or other object stuck in the wound. Press around it and pad the sides to hold it steady." }
      ],
      dont: [
        "Do not remove soaked dressings. Add more and keep pressing.",
        "Do not put a tourniquet on the neck or over a joint.",
        "Do not give the person food or drink.",
        "Do not use the old advice to 'let it bleed' or to use dirt or cobwebs."
      ],
      note: "Bleeding that soaks through a dressing in seconds, spurts, or covers the person's clothing is an emergency. Call first, then act.",
      wiki: ["emergency-bleeding-control", "bleeding", "tourniquet", "shock-circulatory"]
    },
    {
      id: "shock",
      title: "Shock",
      short: "Shock",
      group: "Bleeding & Shock",
      severity: "critical",
      summary: "Shock means the body is not getting enough blood to its organs. It can follow heavy bleeding, burns, severe allergy, heart attack or infection.",
      call: "Call your local emergency number now. Shock can get worse quickly and needs urgent medical care.",
      match: ["shock", "pale clammy", "fainting", "fainted", "faint", "passed out", "collapsed", "weak rapid pulse", "low blood pressure"],
      steps: [
        { h: "Look for the signs", d: "Pale, cold or clammy skin. Fast, weak pulse. Fast, shallow breathing. Dizziness, confusion, restlessness or thirst. Nausea or vomiting. Bluish lips or fingernails. Weakness or fainting." },
        { h: "Call emergency services", d: "Call your local emergency number and follow their instructions. Treat the cause if you can, such as bleeding or anaphylaxis." },
        { h: "Lay the person down", d: "Help them lie on their back. If they are breathing and you do not suspect a head, neck, spine, hip or leg injury, raise their legs about 30 cm (12 in) on a pack or cushion. If lying flat makes breathing harder, let them sit in the most comfortable position." },
        { h: "Keep them warm and calm", d: "Cover them with a blanket or coat and put something under them to insulate from the ground. Loosen tight clothing. Reassure them and stay close." },
        { h: "Do not give food or drink", d: "Do not give food, drink or alcohol. If they are very thirsty, moisten their lips with a little water only." },
        { h: "Handle vomiting and breathing problems", d: "If the person vomits or is unresponsive but breathing normally, put them in the recovery position on their side. If they stop breathing normally, start CPR." },
        { h: "Keep watching", d: "Check breathing and alertness every few minutes until help arrives." }
      ],
      dont: [
        "Do not give anything by mouth if the person is drowsy, confused or vomiting.",
        "Do not give alcohol, caffeine or salt tablets.",
        "Do not let them walk or stand up if they feel faint.",
        "Do not use the old 'feet up' position if you suspect a spinal, head, hip or leg injury, or if it makes breathing worse."
      ],
      note: "If shock comes after a severe allergic reaction, use the anaphylaxis guide. After heavy bleeding, use the severe bleeding guide.",
      wiki: ["shock-circulatory", "anaphylaxis", "emergency-bleeding-control"]
    },
    {
      id: "anaphylaxis",
      title: "Anaphylaxis (Severe Allergic Reaction)",
      short: "Anaphylaxis",
      group: "Breathing & Allergy",
      severity: "critical",
      summary: "Use for a sudden severe allergic reaction with breathing trouble, throat or tongue swelling, widespread hives, or collapse.",
      call: "Call your local emergency number now. If you are alone, use an epinephrine autoinjector first, then call.",
      match: ["anaphylaxis", "allergic reaction", "allergy", "epipen", "epinephrine", "throat swelling", "throat closing", "throat closing up", "swollen tongue", "tongue swelling", "bee sting allergy", "hives trouble breathing"],
      steps: [
        { h: "Recognise it", d: "Swelling of the face, lips, tongue or throat. Trouble breathing, wheezing or a hoarse voice. Widespread hives, flushing or itching. Vomiting or stomach pain. Dizziness, fainting or collapse. A feeling that something terrible is about to happen. It can start within minutes of a food, sting or medicine." },
        { h: "Call emergency services", d: "Call your emergency number. Say 'possible anaphylaxis'. If you are alone and have an autoinjector, use it first." },
        { h: "Use the epinephrine autoinjector", d: "Press the device firmly into the outer middle thigh, through clothing if needed. Follow the instructions on your device, including how long to hold it (often 3 to 10 seconds). Record the time. The medicine works fast." },
        { h: "Position the person", d: "If they feel faint, have them lie flat with legs raised. If they have trouble breathing, let them sit up. Do not let them stand or walk. If they are pregnant, lie them on their left side." },
        { h: "Give a second dose if needed", d: "If symptoms do not improve after 5 to 15 minutes and a second autoinjector is available, use it. Antihistamine pills do not treat breathing trouble or shock. They do not replace epinephrine." },
        { h: "If the person stops breathing normally", d: "Start CPR. If they are unresponsive but breathing, use the recovery position and keep checking." },
        { h: "Go to hospital", d: "Everyone who had epinephrine needs emergency hospital care, even if they feel better. Symptoms can return hours later." }
      ],
      dont: [
        "Do not make the person stand, walk or run. This can worsen shock.",
        "Do not rely on antihistamines or an asthma inhaler alone.",
        "Do not give pills or drinks to someone who is drowsy or has trouble swallowing.",
        "Do not wait to see if it gets better without epinephrine when breathing is affected."
      ],
      note: "Two autoinjectors are often prescribed together. Carry them and know how to use them before you need them.",
      wiki: ["anaphylaxis", "epinephrine-autoinjector", "shock-circulatory"]
    },
    {
      id: "heart-attack",
      title: "Heart Attack",
      short: "Heart attack",
      group: "Heart & Brain",
      severity: "critical",
      summary: "Use for chest pressure, squeezing or fullness that lasts more than a few minutes, or comes and goes, especially with other signs.",
      call: "Call your local emergency number immediately. Say 'possible heart attack'. Do not wait to see if it passes.",
      match: ["heart attack", "chest pain", "chest pressure", "crushing chest", "pain in arm and jaw", "myocardial infarction", "angina"],
      steps: [
        { h: "Know the signs", d: "Chest pressure, squeezing, tightness or fullness, often in the centre or left side. It may spread to the arm, shoulder, neck, jaw, upper back or stomach. Other signs: shortness of breath, cold sweat, nausea, dizziness, fear. Women, older adults and people with diabetes may have less typical signs, such as unusual tiredness, breathlessness, nausea or back pain." },
        { h: "Call emergency services at once", d: "Call your local emergency number. Follow the dispatcher's instructions. Do not drive the person to hospital yourself unless you have no other way to get help." },
        { h: "Sit or lie down", d: "Help the person sit or lie in the most comfortable position, usually half-sitting. Rest helps. Keep them calm and warm. Loosen tight clothing." },
        { h: "Help with their medicine", d: "Help the person take their own prescribed nitroglycerin, following their doctor's instructions. If the person is alert, not allergic to aspirin, has no active bleeding and the dispatcher or a doctor advises it, have them chew one adult aspirin (325 mg) or four low-dose tablets (4 x 81 mg)." },
        { h: "Be ready for cardiac arrest", d: "Watch their breathing. If they become unresponsive and are not breathing normally, start CPR at once and use an AED if available. Stay with them." },
        { h: "Keep them still", d: "Do not let the person walk, climb stairs or carry things. Keep checking breathing and alertness until help arrives." }
      ],
      dont: [
        "Do not wait for chest pain to become severe before calling.",
        "Do not give aspirin if the person is unconscious, allergic to aspirin, vomiting or actively bleeding.",
        "Do not give food, alcohol or other drinks.",
        "Do not let the person drive themselves."
      ],
      note: "Quick treatment can save heart muscle and lives. It is safer to call and be wrong than to wait.",
      wiki: ["myocardial-infarction", "cardiopulmonary-resuscitation", "angina"]
    },
    {
      id: "stroke",
      title: "Stroke",
      short: "Stroke",
      group: "Heart & Brain",
      severity: "critical",
      summary: "Use the FAST check: Face droops, Arm is weak, Speech is strange, Time to call. Note the time symptoms started.",
      call: "Call your local emergency number now. Say 'possible stroke'. Note the exact time the person was last known to be well. Stroke treatment is time-critical.",
      match: ["stroke", "face drooping", "slurred speech", "sudden weakness", "one side weak", "unable to speak", "TIA", "mini stroke"],
      steps: [
        { h: "Do the FAST check", d: "Face: ask the person to smile. Does one side droop? Arms: ask them to raise both arms. Does one arm drift down? Speech: ask them to repeat a simple sentence. Is it slurred or strange? Time: if you see any of these signs, call emergency services at once." },
        { h: "Note the time", d: "Write down the time the person was last known to be well, or when symptoms started. Emergency staff need this to choose treatment." },
        { h: "Call emergency services", d: "Call your local emergency number even if symptoms go away. A transient ischaemic attack (mini-stroke) is a warning that needs urgent care." },
        { h: "Keep them safe and calm", d: "Help them lie down, with the head and shoulders slightly raised, or sit in a comfortable position. Loosen tight clothing. Reassure them." },
        { h: "Nothing by mouth", d: "Do not give food, drink or pills. Aspirin should only be given if emergency services tell you to give it. Swallowing may be unsafe after a stroke." },
        { h: "Watch breathing and alertness", d: "If they vomit or are unresponsive but breathing normally, place them in the recovery position. If they stop breathing normally, start CPR." }
      ],
      dont: [
        "Do not wait to see if symptoms clear on their own.",
        "Do not give aspirin unless emergency staff tell you to.",
        "Do not give food, water or medicine by mouth.",
        "Do not drive the person yourself when an ambulance can be called."
      ],
      note: "Other sudden signs: loss of vision or double vision, sudden severe headache, dizziness, loss of balance or trouble walking. Call emergency services.",
      wiki: ["stroke", "transient-ischemic-attack", "recovery-position"]
    },
    {
      id: "seizure",
      title: "Seizure",
      short: "Seizure",
      group: "Heart & Brain",
      severity: "urgent",
      summary: "A seizure is a burst of abnormal electrical activity in the brain. Most stop on their own within 2 minutes. Protect the person from injury.",
      call: "Call your local emergency number if the seizure lasts more than 5 minutes, comes again without full recovery, is the person's first seizure, or they are injured, pregnant, diabetic, in water, or do not wake up.",
      match: ["seizure", "convulsion", "epilepsy", "shaking uncontrollably", "status epilepticus"],
      steps: [
        { h: "Stay calm and time it", d: "Note the time the seizure starts. Most seizures stop by themselves in 1 to 2 minutes." },
        { h: "Protect the person from injury", d: "Move hard or dangerous objects away. Put something soft under the head. Loosen tight neckwear. Do not restrain them or try to hold their limbs." },
        { h: "Do not put anything in the mouth", d: "Do not put your fingers, a spoon, a wallet or any object into the mouth. A person cannot swallow their tongue. This old myth causes broken teeth and injuries." },
        { h: "When the shaking stops", d: "Turn the person onto their side in the recovery position. Open the airway. Wipe away saliva or vomit. Stay with them and reassure them as they wake. They may be confused or tired for some time." },
        { h: "Check breathing", d: "If they are not breathing normally after the seizure, start CPR. If they are breathing, keep checking until they wake fully." },
        { h: "Know when to call for help", d: "Call emergency services for: seizure longer than 5 minutes; a second seizure before they recover; first-ever seizure; injury; pregnancy; diabetes; seizure in water; difficulty breathing; or the person does not wake up. Pause breathing (apnoea) or blue lips during the seizure also need urgent help." }
      ],
      dont: [
        "Do not put anything in the mouth.",
        "Do not hold the person down.",
        "Do not give food, drink or pills until they are fully awake.",
        "Do not crowd the person after the seizure."
      ],
      note: "If the person has diagnosed epilepsy and the seizure follows their usual pattern and stops quickly, they may not need an emergency call. Follow their seizure care plan if they have one.",
      wiki: ["seizure", "recovery-position", "epilepsy"]
    },
    {
      id: "burns",
      title: "Burns & Scalds",
      short: "Burns",
      group: "Injury",
      severity: "urgent",
      summary: "Cool a burn with cool running water for 20 minutes. Do not use ice, butter, oil or toothpaste.",
      call: "Call emergency services for a large or deep burn, a burn on the face, hands, feet, genitals or a joint, any electrical or chemical burn, or signs of smoke inhalation (hoarse voice, cough, soot around the mouth).",
      match: ["burn", "burns", "burned", "scald", "scalded", "burnt", "fire burn", "chemical burn", "hot water burn", "electric shock", "electrocuted", "electrocution"],
      steps: [
        { h: "Stop the burning", d: "Move the person away from the heat or flames. Smother flames with a blanket. Switch off the power for an electrical burn before touching the person. Remove hot, wet or smouldering clothing and jewellery if it is not stuck to the skin." },
        { h: "Cool with running water for 20 minutes", d: "Hold the burn under cool running water for 20 minutes. If there is no running water, soak a clean cloth in cool water and change it often. Start cooling as soon as possible, even up to 3 hours after the burn. Do not use ice or ice water. Keep the rest of the person warm, especially children and older adults." },
        { h: "Remove tight items", d: "Take off rings, watches and bracelets before swelling starts. Do not peel off clothing that is stuck to the burn." },
        { h: "Cover the burn loosely", d: "Cover with cling film (do not pull it tight) or a clean, sterile, non-stick dressing. A clean plastic bag works for a hand or foot. Do not use cotton wool, adhesive tape or fluffy material on the burn." },
        { h: "Chemical and electrical burns", d: "Chemical: brush off any dry powder with a gloved hand, then flush with cool running water for at least 20 minutes. Electrical: make sure the power is off before you touch the person. Electrical burns can cause serious internal injury even when the skin looks small." },
        { h: "Watch for shock and breathing problems", d: "Keep the person lying down and warm. Do not give food or drink. Signs of smoke inhalation: cough, hoarse voice, soot in the nose or mouth, burnt nose hairs, trouble breathing. Call emergency services and be ready to start CPR." },
        { h: "Small burns at home", d: "For a small, red, painful burn with no blisters, cool it for 20 minutes. Keep it clean. Do not pop blisters. Simple pain relief such as paracetamol or ibuprofen may help if the person can take it safely." }
      ],
      dont: [
        "Do not use ice, snow, butter, oil, toothpaste, egg white or soap on a burn.",
        "Do not break blisters.",
        "Do not use adhesive dressings directly on a burn.",
        "Do not give food or drink to a person with a serious burn."
      ],
      note: "A burn that looks white, brown, charred or leathery, or that does not hurt, may be deep. Get medical help. Burns to the face or airways are an emergency.",
      wiki: ["burn", "first-aid", "shock-circulatory"]
    },
    {
      id: "fractures",
      title: "Broken Bones & Dislocations",
      short: "Broken bones",
      group: "Injury",
      severity: "urgent",
      summary: "Do not straighten a deformed limb. Keep it still and support it in the position found.",
      call: "Call emergency services for an open fracture, an obvious deformity, a suspected broken hip, femur (thigh bone), pelvis, spine, neck or skull, a limb that is cold, pale, blue or numb, or if you are unsure.",
      match: ["fracture", "broken bone", "broken arm", "broken leg", "broken wrist", "broken ankle", "dislocated", "dislocation", "bone sticking out", "suspected fracture"],
      steps: [
        { h: "Check for danger and keep still", d: "Make sure the scene is safe. Tell the person to stay still. Do not move them unless there is immediate danger." },
        { h: "Look for signs", d: "Deformity or an odd angle, swelling, bruising, severe pain, inability to use or put weight on the limb, a grating feeling, or a wound with bone showing. A dislocation looks similar: the joint is out of place." },
        { h: "Control bleeding and cover open wounds", d: "For an open fracture, do not push the bone back in. Cover the wound with a clean dressing. Apply gentle pressure around the wound, not on the bone end. Call emergency services." },
        { h: "Support in the position found", d: "Steady the limb with your hands or pad it with clothing, rolled towels or a blanket. Do not try to straighten it. For an arm, a sling can help: support the forearm across the chest, keeping the hand higher than the elbow if possible." },
        { h: "Splint only if you must move the person", d: "If help is far away and the person must be moved, splint the limb in the position found. Pad the splint. Include the joints above and below the injury. Check fingers or toes before and after: colour, warmth, feeling and movement. Loosen the splint if they turn pale, cold or numb." },
        { h: "Cool, rest and watch for shock", d: "Put a cold pack wrapped in cloth on the injury for 15 to 20 minutes. Keep the person lying down and warm. Do not give food or drink in case surgery is needed. Watch for signs of shock." }
      ],
      dont: [
        "Do not straighten, rotate or pull on the injured limb.",
        "Do not push a protruding bone back into the wound.",
        "Do not give food or drink if it is a serious injury.",
        "Do not wrap a bandage so tightly that fingers or toes turn numb, pale or blue."
      ],
      note: "Suspect a broken hip or thigh bone in an older person after a fall if they cannot stand or walk, or one leg looks shorter and turns outward. Keep them still and call emergency services.",
      wiki: ["bone-fracture", "splint-medicine", "joint-dislocation", "shock-circulatory"]
    },
    {
      id: "sprains",
      title: "Sprains & Strains",
      short: "Sprains",
      group: "Injury",
      severity: "selfcare",
      summary: "Use PRICE: Protect, Rest, Ice, Compress and Elevate. Get help if you cannot put weight on the joint or it looks deformed.",
      call: "Seek medical care if you cannot bear weight or use the joint, the joint looks deformed, the pain is severe, or the toes or fingers are numb, cold or blue. Call emergency services for a back, neck or head injury.",
      match: ["sprain", "strain", "twisted ankle", "rolled ankle", "swollen ankle", "sprained wrist", "pulled muscle", "strained muscle", "twisted knee"],
      steps: [
        { h: "Protect and rest the injury", d: "Stop the activity. Do not put weight on the injured joint if it hurts. Use a stick, crutch or support if you must walk." },
        { h: "Ice for 15 to 20 minutes", d: "Put a cold pack or bag of frozen peas wrapped in a cloth on the injury. Use it for 15 to 20 minutes every 2 to 3 hours for the first 24 to 48 hours. Do not put ice directly on the skin." },
        { h: "Compress with a bandage", d: "Wrap an elastic bandage snugly around the joint. It should support without cutting off blood. Loosen it if the toes or fingers turn pale, blue, cold or numb." },
        { h: "Elevate", d: "Raise the injured limb above the level of the heart when you can, using pillows. This helps reduce swelling." },
        { h: "Move gently later", d: "After the first day or two, start gentle movement as the pain allows. Avoid heat, alcohol, running and massage for the first 72 hours." },
        { h: "Take simple pain relief if needed", d: "Paracetamol or ibuprofen may help if the person can take them safely. Follow the label." }
      ],
      dont: [
        "Do not apply heat, rub the area or drink alcohol in the first 72 hours. These can increase swelling.",
        "Do not try to 'run off' a serious sprain or keep playing.",
        "Do not wrap the bandage so tight that it causes numbness or tingling."
      ],
      note: "A loud pop, a feeling of the joint giving way, or fast swelling can mean a torn ligament or a break. Get it checked.",
      wiki: ["sprain", "bone-fracture"]
    },
    {
      id: "nosebleed",
      title: "Nosebleed",
      short: "Nosebleed",
      group: "Injury",
      severity: "selfcare",
      summary: "Sit up, lean forward and pinch the soft part of the nose for 10 to 15 minutes without letting go.",
      call: "Call emergency services if bleeding lasts more than 20 minutes despite pressure, is very heavy, follows a head injury, or the person takes blood-thinning medicine and the bleeding will not stop. Get help if the person feels faint.",
      match: ["nosebleed", "nose bleed", "bleeding from nose", "nose bleeding", "nose is bleeding", "bloody nose"],
      steps: [
        { h: "Sit up and lean forward", d: "Sit the person upright and have them lean slightly forward. This keeps blood from running down the throat, which can cause vomiting." },
        { h: "Pinch the soft part of the nose", d: "Pinch the soft part of the nose, just below the bridge, firmly with your thumb and index finger. Breathe through the mouth. Keep the pinch steady for 10 to 15 minutes without letting go to check." },
        { h: "Add a cold pack", d: "Place a cold pack or wrapped ice on the bridge of the nose and the forehead. This can help slow the bleeding." },
        { h: "Spit out blood", d: "Have the person spit out any blood in the mouth instead of swallowing it. Do not let them blow or pick the nose for several hours." },
        { h: "If bleeding continues", d: "If bleeding lasts more than 20 minutes with pressure, or restarts heavily, get medical help. Keep pinching and leaning forward while you get help." }
      ],
      dont: [
        "Do not tilt the head back. Blood can run into the throat and make the person sick.",
        "Do not let go of the nose every minute to check. Hold steady pressure.",
        "Do not stuff tissues or cotton deep into the nose."
      ],
      note: "Nosebleeds are common in dry air and at high altitude. Do not blow the nose for 12 hours after it stops.",
      wiki: ["nosebleed", "first-aid"]
    },
    {
      id: "eye-injury",
      title: "Eye Injury",
      short: "Eye injury",
      group: "Injury",
      severity: "urgent",
      summary: "Flush chemical splashes with water for at least 15 to 20 minutes. Never rub the eye or pull out an embedded object.",
      call: "Call emergency services or go straight to an emergency eye service for chemical burns, an object stuck in the eye, a strong blow to the eye, blood in the eye, sudden vision loss or severe pain.",
      match: ["eye injury", "chemical in eye", "something in eye", "object in eye", "eye pain", "burnt eye", "bleach in eye", "eye splash"],
      steps: [
        { h: "Chemical splash: flush at once", d: "Start flushing the eye with clean, cool running water right away. Keep flushing for at least 15 to 20 minutes. Tilt the head so the water flows away from the other eye. Remove contact lenses if they come out easily. Do not stop to look for the chemical first. Keep flushing while you get help." },
        { h: "Tiny loose particle", d: "Do not rub the eye. Ask the person to blink several times, or gently flush the eye with clean water. If the particle does not come out, cover the eye and get medical help. Do not use tweezers or a matchstick to dig it out." },
        { h: "Object stuck in the eye", d: "Do not try to remove it. Do not let the person rub or press the eye. Cover the eye with a rigid shield, such as the base of a paper cup or a thick pad, taped to the brow and cheek without pressing the eye. Keep both eyes still. Get emergency care." },
        { h: "Blow to the eye", d: "Put a cold pack wrapped in cloth on the eye for 15 to 20 minutes. The person should rest and avoid straining. Get medical help if vision is blurry or there is blood, severe pain, or the eye does not move normally." }
      ],
      dont: [
        "Do not rub the eye.",
        "Do not put ointment, drops or home remedies in an injured eye unless a doctor tells you to.",
        "Do not remove an embedded object or let the person touch it."
      ],
      note: "Chemical eye injuries are time-critical. Flush first, then call for help, and keep flushing during transport.",
      wiki: ["eye-injury", "burn", "first-aid"]
    },
    {
      id: "head-spine",
      title: "Head & Spine Injury",
      short: "Head & spine",
      group: "Injury",
      severity: "critical",
      summary: "Keep a person with a suspected head or spine injury still until help arrives. Call emergency services for any warning sign.",
      call: "Call emergency services for loss of consciousness, confusion, repeated vomiting, unequal pupils, seizure, clear fluid or blood from the nose or ears, severe or worsening headache, weakness or numbness, neck or back pain, or a fall from height or a diving accident.",
      match: ["head injury", "head trauma", "spinal injury", "spine injury", "concussion", "hit head", "neck injury", "back injury", "skull fracture", "knocked out", "diving accident"],
      steps: [
        { h: "Check danger and call for help", d: "Do not move the person unless they are in immediate danger. Call your emergency number for any serious mechanism or warning sign." },
        { h: "Keep the head and neck still", d: "Tell the person not to move. Kneel at their head and hold both sides of the head steady in the position you found it. Keep the head in line with the spine. Do not twist or pull." },
        { h: "Watch the airway and breathing", d: "If the person is breathing, keep the head still and monitor. If they vomit, turn them gently onto their side while keeping the head and neck aligned, ideally with helpers. If they are not breathing normally and you are trained, open the airway with a jaw thrust while holding the head still, or use the recovery position if no spinal injury is suspected. Start CPR if needed." },
        { h: "Only move if you must", d: "If you must move them (for example, fire or rising water), use several helpers. Keep the head, neck and back in one line. Move the person as a unit onto a firm flat surface. A log roll needs at least three trained helpers." },
        { h: "Concussion", d: "After a bump to the head, watch for headache, dizziness, nausea, confusion, memory problems or trouble sleeping. The person should rest and avoid sport or hard work for at least 24 to 48 hours. Someone should stay with them. Get medical advice before returning to sport." },
        { h: "Keep warm and keep checking", d: "Cover the person to keep them warm. Check breathing and alertness often until help arrives. Do not give food, drink or pain medicine if they are drowsy." }
      ],
      dont: [
        "Do not remove a helmet or move the person unless they are in danger or not breathing.",
        "Do not give food, drink or medicine to a drowsy or confused person.",
        "Do not let a person with a head injury go to sleep alone without checking on them.",
        "Do not let anyone with a suspected spine injury sit up, walk or be carried over a shoulder."
      ],
      note: "Symptoms can appear hours after the injury. Get help at once if the person becomes more drowsy, confused, vomits repeatedly or has a seizure.",
      wiki: ["head-injury", "spinal-cord-injury", "concussion", "glasgow-coma-scale", "recovery-position"]
    },
    {
      id: "hypothermia",
      title: "Hypothermia",
      short: "Hypothermia",
      group: "Environment",
      severity: "critical",
      summary: "Use when a person is cold and shivering, confused, clumsy or drowsy. Stop the shivering means it is getting worse.",
      call: "Call emergency services for severe hypothermia: shivering has stopped, confusion, drowsiness, slow breathing or pulse, or unconsciousness. Handle the person gently.",
      match: ["hypothermia", "too cold", "freezing", "shivering", "cold exposure", "low body temperature", "frostbite and hypothermia"],
      steps: [
        { h: "Know the signs", d: "Mild: shivering, cold skin, numb hands, slurred speech, clumsiness. Severe: shivering stops, confusion, drowsiness, slow breathing and pulse, loss of consciousness. Watch for the 'umbles': stumbling, mumbling, fumbling, grumbling." },
        { h: "Move to warmth and keep them still", d: "Get the person out of wind, rain and snow into a dry shelter. Handle them gently. Rough movement can trigger dangerous heart rhythms in a cold person." },
        { h: "Remove wet clothing and insulate", d: "Remove wet clothes, cutting them off if needed. Pat the skin dry. Put dry layers on the person and cover the head and neck. Insulate them from the cold ground with a mat, backpack, dry clothing or branches." },
        { h: "Apply gentle heat", d: "Put warm packs wrapped in cloth on the neck, armpits and groin. Use a space blanket, sleeping bag or dry blankets. Share body heat in a sleeping bag for mild cases." },
        { h: "Warm drinks only if fully awake", d: "If the person is fully conscious and can swallow, give warm, sweet, non-alcoholic drinks. Do not give drinks to a drowsy or confused person." },
        { h: "Check breathing and be ready for CPR", d: "If the person is unresponsive and not breathing normally, call emergency services and start CPR. In cold people, CPR may need to continue for a long time. Do not stop early. If they are breathing but unresponsive, use the recovery position and keep insulating them from the ground." }
      ],
      dont: [
        "Do not rub or massage the limbs or skin.",
        "Do not use hot baths, showers, hot water bottles directly on skin, fires or heaters to rewarm quickly.",
        "Do not give alcohol or caffeine.",
        "Do not let the person walk or drink if they are confused or drowsy."
      ],
      note: "Mild hypothermia can be treated by warming slowly and keeping the person active. Severe hypothermia is a medical emergency. Cold, stiff people can sometimes be revived, so continue CPR until help takes over.",
      wiki: ["hypothermia", "frostbite", "trench-foot", "space-blanket"]
    },
    {
      id: "frostbite",
      title: "Frostbite",
      short: "Frostbite",
      group: "Environment",
      severity: "urgent",
      summary: "Frozen skin turns pale, waxy, hard and numb. Rewarm slowly in warm water, not hot water, and never rub the area.",
      call: "Seek medical care for frostbite on the face, hands or feet, for blisters, or if the area does not return to normal colour and feeling. Hypothermia often comes with frostbite. Call emergency services for severe hypothermia.",
      match: ["frostbite", "frozen fingers", "frozen toes", "frozen skin", "frost nip", "white numb fingers"],
      steps: [
        { h: "Know the signs", d: "Early (frostnip): cold, pale or red skin, pins and needles or numbness. Later: white, waxy, grey or blue skin that feels hard or wooden. The area may feel numb, or burn and ache. Blisters can form after rewarming." },
        { h: "Move to a warm, dry place", d: "Get out of the cold and wind. Remove wet clothing, rings, watches and tight items from the frozen area. Do not walk on frostbitten feet unless you have to. Keep the person still and warm." },
        { h: "Rewarm in warm water", d: "Soak the frozen part in warm water at about 37 to 39 C (98.6 to 102 F) for 15 to 30 minutes. Check the water with your hand; it should feel comfortably warm, not hot. If you have no thermometer, add warm water as it cools. For the face, ear or nose, use a warm, damp cloth or your own body heat." },
        { h: "Stop when it is pink and soft", d: "Take the part out when it is pink, soft and feels normal again. Dry it gently. Put clean gauze between fingers and toes to keep them apart. Cover with a loose, dry sterile dressing and keep warm." },
        { h: "Do not refreeze", d: "Once the area is thawed, keep it from freezing again. Do not rewarm a frozen part if there is a chance it will freeze again before you reach help. In that case, keep it wrapped and get to shelter first." },
        { h: "Pain relief", d: "Rewarming can be very painful. Ibuprofen or paracetamol may help if the person can take them safely. Give small sips of warm drink if they are fully awake." }
      ],
      dont: [
        "Do not rub the area with snow, cloth or your hands.",
        "Do not use fires, heaters, hot water bottles or a stove to thaw frostbite.",
        "Do not break blisters.",
        "Do not give alcohol or let the person smoke."
      ],
      note: "Frostbite is caused by cold freezing the skin and deeper tissue. Wind, wet clothing and touching cold metal make it worse. Get medical help even if the area looks better after rewarming.",
      wiki: ["frostbite", "hypothermia", "photokeratitis"]
    },
    {
      id: "heat-illness",
      title: "Heat Stroke & Heat Exhaustion",
      short: "Heat illness",
      group: "Environment",
      severity: "critical",
      summary: "Heat stroke is confusion or collapse in the heat. Cool the person at once and call emergency services. Cool first, move second.",
      call: "Call emergency services for heat stroke: confusion, slurred speech, loss of coordination, agitation, seizure, unconsciousness, or a very high body temperature. Heat exhaustion that does not improve in 1 hour, or gets worse, also needs urgent help.",
      match: ["heat stroke", "heatstroke", "heat exhaustion", "overheating", "too hot", "heat illness", "hot and confused", "collapsed in heat"],
      steps: [
        { h: "Tell heat stroke from heat exhaustion", d: "Heat stroke: hot skin (wet or dry), confusion, slurred speech, clumsiness, agitation, seizure, or unconsciousness. The body temperature is high, often 40 C (104 F) or more. Heat exhaustion: heavy sweating, cool clammy or pale skin, weakness, dizziness, headache, nausea, muscle cramps, fast weak pulse. The person is still alert." },
        { h: "Heat stroke: call emergency services", d: "Call your emergency number and say 'heat stroke'. Do this while you start cooling. Every minute of cooling matters." },
        { h: "Heat stroke: cool aggressively", d: "Move the person to shade or a cool place. Remove excess clothing. Immerse them in cold water up to the neck or chest if it is available and safe to do so. If not, pour or spray cool water over the whole body while fanning them. Put ice packs wrapped in cloth on the neck, armpits and groin. Use wet towels or a wet sheet. Keep cooling until the person improves or emergency staff take over. Check breathing." },
        { h: "Heat exhaustion: cool and rehydrate", d: "Move the person to a cool place, rest, loosen clothing, and wet the skin or apply cool cloths with a fan. Give small sips of cool water or an oral rehydration drink if they are fully awake and can swallow. No alcohol or caffeine. Stay with them and watch for signs of heat stroke." },
        { h: "When to get more help", d: "Call emergency services if heat exhaustion does not improve within 1 hour, or if the person vomits, becomes confused, faints or stops sweating while hot. If they are unresponsive and not breathing normally, start CPR." }
      ],
      dont: [
        "Do not give drinks to a person who is confused, drowsy, vomiting or unconscious.",
        "Do not give salt tablets.",
        "Do not leave anyone in a parked car or small closed tent in the sun.",
        "Do not delay cooling to move the person to a far place. Cool where they are."
      ],
      note: "Children, older adults, people who are overweight, and people taking certain medicines are at higher risk. Drink water often and rest in shade during hot work.",
      wiki: ["heat-stroke", "heat-exhaustion", "hyperthermia", "dehydration"]
    },
    {
      id: "drowning",
      title: "Drowning",
      short: "Drowning",
      group: "Environment",
      severity: "critical",
      summary: "Get the person out of the water safely. If they are not breathing normally, give rescue breaths first, then CPR.",
      call: "Call emergency services at once. Every person who has been rescued from drowning should be checked by a doctor, even if they seem fine at first.",
      match: ["drowning", "drowned", "in the water", "water rescue", "not breathing after water", "pulled from water", "near drowning"],
      steps: [
        { h: "Do not become a victim yourself", d: "Shout for help. Reach out with a stick, paddle, rope, towel or branch, or throw a float, cooler or empty bottle tied to a rope. In a boat, move carefully beside the person. Only swim to the person if you are trained in water rescue and it is safe. Call emergency services." },
        { h: "Remove the person from the water", d: "Get them to land or a boat as quickly as you safely can. Keep their head out of the water. If you are trained and have a float, you can give rescue breaths in the water." },
        { h: "Check breathing", d: "If the person is unresponsive and not breathing normally, start resuscitation. Do not waste time trying to drain water from the lungs, and do not press the belly to push water out." },
        { h: "Give 5 rescue breaths, then CPR", d: "If trained, open the airway with a head tilt and chin lift. Give 5 rescue breaths (ERC and UK guidance; the AHA advises 2 breaths), then start 30 chest compressions to 2 breaths. If you cannot give breaths, give continuous chest compressions until help arrives." },
        { h: "Use an AED", d: "Bring an AED as soon as possible. Quickly dry the chest and remove wet clothing from where the pads go, then attach the pads and follow the prompts." },
        { h: "If breathing returns", d: "Put the person in the recovery position on their side. Keep them warm: remove wet clothes, wrap them in dry blankets or a coat. Watch their breathing closely until help arrives, because breathing can fail again." },
        { h: "After a dive or fall into water", d: "Treat the person as if they may have a neck or spine injury. Keep the head and neck still and in line with the body. Move them only if they are not breathing and need CPR." }
      ],
      dont: [
        "Do not enter the water alone unless you are trained and have a float.",
        "Do not try to drain water from the lungs or do abdominal thrusts on a drowning victim.",
        "Do not leave the person alone after they wake up.",
        "Do not assume a child who seems fine after a near-drowning is safe. Get them checked."
      ],
      note: "Drowning is silent. A drowning person often cannot wave or call for help. Cold-water immersion also causes hypothermia, so handle them gently and keep them warm after resuscitation.",
      wiki: ["drowning", "cardiopulmonary-resuscitation", "hypothermia", "recovery-position"]
    },
    {
      id: "snakebite",
      title: "Snakebite",
      short: "Snakebite",
      group: "Toxins & Bites",
      severity: "critical",
      summary: "Keep the person calm and still. Immobilise the bitten limb. Do not cut, suck or use a tourniquet.",
      call: "Call emergency services and arrange fast transport to a hospital. Antivenom is the only real treatment for a serious snakebite.",
      match: ["snakebite", "snake bite", "bitten by a snake", "snake venom", "viper", "rattlesnake", "cobra bite"],
      steps: [
        { h: "Move away from the snake", d: "Move slowly and calmly out of striking range. Do not try to catch or kill the snake. If you can, take a photo from a safe distance or note its colour, pattern and size. Do not approach it again." },
        { h: "Call emergency services", d: "Call your local emergency number. Tell them where you are and that you have a snakebite. Arrange evacuation to a hospital." },
        { h: "Keep the person still and calm", d: "Have them lie down and stay quiet. Movement and fear speed up the spread of venom. Keep them warm and comfortable." },
        { h: "Immobilise the bitten limb", d: "Keep the bitten arm or leg still, at about heart level or slightly below. Use a splint or sling to support it. Remove rings, watches, tight clothing or footwear from the limb before swelling starts." },
        { h: "Mark the swelling", d: "If you have a pen, mark the edge of the swelling on the skin and write the time next to it. This helps doctors judge how fast it is spreading." },
        { h: "Remove anything tight", d: "Take off anything that could become a ring around a swollen limb. Do not use ice, a tourniquet or a tight bandage." },
        { h: "Watch breathing and alertness", d: "Keep checking that the person is breathing. If they become unresponsive and are not breathing normally, start CPR. Get them to a hospital even if the bite looks mild at first: serious signs can be delayed by hours." }
      ],
      dont: [
        "Do not cut the wound or try to suck out venom with your mouth or a pump.",
        "Do not apply a tourniquet, ice or a heating pad.",
        "Do not give alcohol, caffeine or aspirin.",
        "Do not let the person walk if you can bring help to them. If you must walk, move slowly."
      ],
      note: "Most snakes are not venomous, and many venomous bites do not inject venom. But you cannot tell for sure. Treat every snakebite as serious and get medical help. Do not use traditional pressure bandages unless local emergency advice tells you to.",
      wiki: ["snakebite", "animal-bite", "shock-circulatory"]
    },
    {
      id: "poisoning",
      title: "Poisoning & Carbon Monoxide",
      short: "Poisoning & CO",
      group: "Toxins & Bites",
      severity: "critical",
      summary: "Call poison control or emergency services. Do not make the person vomit. Move anyone with gas or smoke exposure to fresh air.",
      call: "Call your local poison control centre or emergency number at once. Keep the container, plant or label to show the responders. For carbon monoxide or smoke, get everyone into fresh air and call emergency services.",
      match: ["poisoning", "poisoned", "swallowed poison", "drank bleach", "swallowed bleach", "rat poison", "ate berries", "toxic plant", "carbon monoxide", "gas leak", "smoke inhalation", "overdose", "ate unknown plant", "swallowed pills"],
      steps: [
        { h: "Make the scene safe", d: "Do not put yourself in danger. For gas, smoke or fumes, open doors and windows if safe, turn off the source, and move the person to fresh air. Do not switch on lights or use flames if you smell gas." },
        { h: "Call for advice", d: "Call your poison control centre or emergency number. Have the product name, container, plant, or a photo ready. Say how much was taken and when." },
        { h: "Swallowed poison", d: "Rinse the mouth. Do not make the person vomit. Do not give salt water, mustard, oil or home remedies. If the person is fully alert and it is not a corrosive substance, you may give small sips of water. For corrosives such as bleach, drain cleaner or battery acid, do not try to neutralise them. Get urgent medical care." },
        { h: "If the person is drowsy, vomiting or having a seizure", d: "Do not give anything by mouth. Place them in the recovery position on their side. If they are not breathing normally, start CPR. Take the container or a sample of the plant to the hospital." },
        { h: "Poison on skin or in eyes", d: "Remove contaminated clothing. Rinse the skin or flush the eye with cool running water for at least 15 to 20 minutes. Call poison control or emergency services." },
        { h: "Carbon monoxide", d: "Carbon monoxide is a gas with no smell, colour or taste. Signs: headache, dizziness, nausea, weakness, confusion, chest pain, and loss of consciousness. If several people or pets in the same place feel sick, suspect it. Move everyone to fresh air and call emergency services. Do not go back inside. If the person is unresponsive and not breathing normally, start CPR." },
        { h: "Check for an antidote only with advice", d: "Give activated charcoal, antidotes or other treatments only when a poison centre or emergency clinician tells you to. Do not use a home 'detox' or folk remedy." }
      ],
      dont: [
        "Do not induce vomiting unless a poison expert tells you to.",
        "Do not give food, drink or medicine to an unconscious, drowsy or fitting person.",
        "Do not enter a space with suspected gas or fumes without proper protection.",
        "Do not rely on a carbon monoxide alarm as a substitute for moving to fresh air."
      ],
      note: "Children explore by mouth. Keep medicines, batteries, cleaning products and unknown plants out of reach. A button battery or magnet swallowed is always an emergency.",
      wiki: ["poisoning", "carbon-monoxide-poisoning", "recovery-position", "mushroom-poisoning", "list-of-poisonous-plants"]
    },
    {
      id: "opioid-overdose",
      title: "Suspected Opioid Overdose",
      short: "Opioid overdose",
      group: "Toxins & Bites",
      severity: "critical",
      summary: "Use for a person who is limp, very sleepy or not breathing normally, with tiny pupils. Give naloxone if you have it and call emergency services.",
      call: "Call emergency services now. Say 'possible opioid overdose'. Naloxone wears off before many opioids do, so the person needs medical care even if they wake up.",
      match: ["opioid overdose", "naloxone", "narcan", "fentanyl overdose", "heroin overdose", "drug overdose", "overdosed", "unconscious and slow breathing"],
      steps: [
        { h: "Check for danger and try to wake them", d: "Check the scene for powders, fumes or needles. Put on gloves if you have them. Shout their name and rub your knuckles firmly on the centre of the chest. Look for signs: slow, shallow or no breathing; snoring or gurgling; blue or grey lips; tiny pupils; limp body; no response." },
        { h: "Call emergency services", d: "Call your emergency number. Give the location and say 'possible opioid overdose, not breathing normally'. Ask for naloxone if you do not have it." },
        { h: "Give naloxone", d: "If you have naloxone nasal spray: insert the nozzle in one nostril and press the plunger firmly. If you have an injectable kit: follow the kit instructions, usually into the thigh or shoulder muscle. Make sure the person is lying down." },
        { h: "Support breathing", d: "If the person is not breathing normally, start CPR: 30 chest compressions and 2 rescue breaths if trained. If you cannot give breaths, do chest compressions only. If they are breathing but unresponsive, place them in the recovery position and keep watching their breathing." },
        { h: "Repeat naloxone if needed", d: "If there is no response after 2 to 3 minutes, give another dose of naloxone if you have it. Strong opioids such as fentanyl may need more than one dose. Keep doing rescue breaths or CPR while you wait for help." },
        { h: "After they wake up", d: "Stay with them. Naloxone can wear off in 30 to 90 minutes and the overdose can return. They may feel sick, confused or agitated when they wake. Keep them calm and do not let them use more drugs. Get them to hospital." }
      ],
      dont: [
        "Do not slap, shock, inject stimulants or put the person in an ice bath.",
        "Do not leave the person alone.",
        "Do not give food or drink to a drowsy person.",
        "Do not handle unknown powders without protection. If you may have touched fentanyl, wash your hands with soap and water. Do not eat, drink or rub your eyes."
      ],
      note: "Naloxone is safe and cannot harm someone who has not taken opioids. Good Samaritan laws in many places protect people who call for help in an overdose. Call anyway.",
      wiki: ["opioid-overdose", "naloxone", "recovery-position", "cardiopulmonary-resuscitation"]
    },
    {
      id: "low-blood-sugar",
      title: "Low Blood Sugar (Hypoglycaemia)",
      short: "Low blood sugar",
      group: "Heart & Brain",
      severity: "urgent",
      summary: "Use for a person with diabetes who is shaky, sweaty, confused or acting oddly. If they can swallow, give fast sugar.",
      call: "Call emergency services if the person cannot swallow, is unconscious or has a seizure, or if they do not improve after 15 minutes and a second sugar dose. Do not give anything by mouth to an unconscious person.",
      match: ["hypoglycemia", "low blood sugar", "diabetic emergency", "sugar low", "diabetic coma", "shaky and sweaty"],
      steps: [
        { h: "Look for the signs", d: "Shaking, sweating, pale skin, fast heartbeat, hunger, dizziness, headache, irritability, confusion or odd behaviour. Severe signs: slurred speech, weakness, seizures, or unconsciousness. It is common in people with diabetes who use insulin or certain tablets." },
        { h: "If they are awake and can swallow", d: "Give 15 to 20 grams of fast sugar: 4 glucose tablets, or 150 ml (2/3 cup) of fruit juice or regular (not diet) soft drink, or 1 tablespoon of sugar or honey. Do not give chocolate or a full meal first, because fat slows sugar absorption." },
        { h: "Wait 15 minutes and check again", d: "If the person still feels unwell or their blood sugar is still low after 15 minutes, give another dose of fast sugar. When they feel better, give a snack with slow sugar and starch, such as bread, biscuits or fruit, if their next meal is more than an hour away." },
        { h: "If they cannot swallow or are unconscious", d: "Call emergency services. Do not give food or drink. Place them in the recovery position on their side and check breathing. If they stop breathing normally, start CPR. If you are trained and have a prescribed glucagon kit, use it as instructed." },
        { h: "Search for a medical alert", d: "Look for a bracelet, necklace, card or phone medical ID that says diabetes. Stay with the person until they are fully alert and safe." }
      ],
      dont: [
        "Do not give insulin or diabetes tablets to a person with low blood sugar.",
        "Do not give food or drink to an unconscious person.",
        "Do not let the person drive or walk alone until they are fully recovered."
      ],
      note: "A person with diabetes who is acting drunk, confused or aggressive may simply have low blood sugar. Treat first and ask questions later.",
      wiki: ["hypoglycemia", "oral-rehydration-therapy", "recovery-position"]
    },
    {
      id: "altitude-illness",
      title: "Altitude Illness",
      short: "Altitude illness",
      group: "Environment",
      severity: "urgent",
      summary: "Headache, nausea and poor sleep after going high can be mild altitude sickness. Confusion, clumsiness or breath at rest means descend now.",
      call: "Call emergency services or mountain rescue for confusion, clumsiness, breathlessness at rest, coughing pink frothy sputum, or inability to walk. These are signs of HACE or HAPE, which can kill. Descend immediately and start oxygen if available.",
      match: ["altitude sickness", "altitude illness", "mountain sickness", "AMS", "HACE", "HAPE", "high altitude", "altitude headache", "soroche"],
      steps: [
        { h: "Know the signs", d: "Mild acute mountain sickness (AMS): headache plus nausea, tiredness, dizziness or poor sleep, usually after reaching above 2,500 m (8,200 ft). The person can still walk and eat. HACE (brain): confusion, clumsiness, trouble walking in a straight line, severe headache, vomiting, drowsiness. HAPE (lungs): breathlessness at rest, cough (may be pink and frothy), extreme tiredness, fast heartbeat and breathing, blue lips." },
        { h: "Mild AMS: stop and rest", d: "Do not go higher. Rest at the same altitude for 24 to 48 hours. Drink fluids, eat light meals, and take paracetamol or ibuprofen for headache if safe. Do not use alcohol or sleeping pills." },
        { h: "Mild AMS: when to descend", d: "Descend at least 300 to 500 m (1,000 to 1,600 ft) if symptoms get worse, or do not improve after 24 hours of rest. A person who feels better with rest can go down carefully, or wait another day before any ascent." },
        { h: "HACE or HAPE: descend now", d: "Descend immediately with the person. Even a drop of 300 to 1,000 m can help. Do not leave the person alone. Carry them if they cannot walk. Call emergency services or mountain rescue." },
        { h: "Support while descending", d: "Keep the person warm and sitting up if they have breathing trouble. Give oxygen if you have it and are trained. A portable hyperbaric bag (Gamow bag) can help if trained. Medicines such as dexamethasone or nifedipine should only be used by people who know the doses and have been trained." },
        { h: "Prevent it", d: "Ascend slowly above 3,000 m: increase sleeping altitude by no more than 300 to 500 m per day, and take a rest day every 3 to 4 days. 'Climb high, sleep low.' Drink enough water. Avoid alcohol and sedatives. Good fitness does not protect against altitude illness." }
      ],
      dont: [
        "Do not go higher when you feel unwell at altitude.",
        "Do not leave a confused or breathless person alone to 'sleep it off'.",
        "Do not give sleeping pills or alcohol at altitude.",
        "Do not descend a person too fast into a dangerous place. Descend to a safe lower altitude."
      ],
      note: "People with heart or lung disease should ask a doctor before going to high altitude. Some trekkers take acetazolamide to prevent AMS, but only on a doctor's advice.",
      wiki: ["altitude-sickness", "high-altitude-pulmonary-edema", "high-altitude-cerebral-edema", "decompression-sickness"]
    }
  ]
};
