# Undertale Soul Echo: Design & Functional Specification Sheet (DESIGN.md)

**Project Title:** Undertale Soul Echo (Interactive Trait Finder)  
**Theme:** Undertale Retro Dark / CRT Aesthetic  
**Target Screen:** Web (Desktop & Mobile Responsive)  

---

## 1. Design & UI Guidelines

### Color Palette & Design Tokens
* **Background:** Pitch Black (`#000000`)
* **Containers / Text:** Pure White (`#FFFFFF`) with pixelated borders (`border: 2px solid #FFFFFF` or inset double box-shadow borders)
* **Highlight Text:** Yellow (`#FFFF00`) for key prompts, selection pointers, and narrative cues
* **Dimmed / Secondary Text:** Muted Gray (`#888888`)

#### 7 Soul Accent Colors & Traits
| Soul Trait | Associated Color | Hex Code | Canvas / Glow RGB | Image Asset |
| :--- | :--- | :--- | :--- | :--- |
| **Determination** | Red | `#FF0000` | `255, 0, 0` | `image/Determination.webp` |
| **Patience** | Cyan | `#00FFFF` | `0, 255, 255` | `image/Patience.webp` |
| **Bravery** | Orange | `#FF7F00` | `255, 127, 0` | `image/Bravery.webp` |
| **Integrity** | Blue | `#0000FF` | `0, 0, 255` | `image/Integrity.webp` |
| **Perseverance** | Purple | `#800080` | `128, 0, 128` | `image/Persevarance.webp` |
| **Kindness** | Green | `#00FF00` | `0, 255, 0` | `image/Kindness.webp` |
| **Justice** | Yellow | `#FFFF00` | `255, 255, 0` | `image/Justice.webp` |

---

### Typography & Visual Effects
* **Primary Fonts:** 
  - `'VT323', monospace` (Authentic 8-bit text font for questions, dialogue, options, and narrative text)
  - `'Press Start 2P', monospace` (Retro gaming font for top bar icons, headers, and skip hints)
* **Typewriter Effect:** 
  - Text rendered character-by-character (~25ms–30ms printing interval per character).
  - Web Audio API chiptune audio chirps (8-bit square wave pitch pulses) per printed character.
  - User can click or press Space/Enter to instantly skip typewriter animation and display complete dialogue text.
* **CRT Overlay:** 
  - CSS scanline overlay: `background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255,0,0,0.03), rgba(0,255,0,0.01), rgba(0,0,255,0.03))`
  - Subtle vintage scanline texture overlay across the fixed viewport.
* **Centered Soul Image Display:** 
  - Centered floating pixel soul graphics using the transparent WebP images from the `image/` directory.
  - Floating bobbing (`translateY(-8px)`) and breathing pulse (`scale(1.1)`) keyframe animations.
  - Dynamic filter drop-shadow matching the active soul trait color without any background block.

---

## 2. Mechanics & Scoring Logic

### Score Initialization
All 7 Soul trait scores start initialized at 0:
```json
{
  "red": 0,
  "cyan": 0,
  "orange": 0,
  "blue": 0,
  "purple": 0,
  "green": 0,
  "yellow": 0
}
```

### Scoring Rule
Selecting an answer option adds **+2 Points** to the associated trait.
* Each of the 6 scenario questions presents 4 distinct options mapping to specific traits.
* Maximum possible score for a single trait after Q6 is **+6 Points**.

### Resolution & Winner Calculation
After Question 6 is answered:
1. Calculate `MAX(scores)` across all 7 traits.
2. Filter all traits matching `MAX(scores)`.
3. **Tie-Breaker Rule:**
   - **Condition A:** If a tie occurs and **Red (Determination)** is among the highest-scoring traits, **Red (Determination)** takes absolute priority.
   - **Condition B:** Otherwise, if Red is not involved in the tie, select the trait tied to the user's **latest selection** (most recently selected option trait).

---

## 3. Question & Scenario Breakdown

### Question 1: The Group Chat Disaster
> *"Your team or group chat is spiraling. Deadlines are coming up fast, two people are arguing, and nobody is actually getting any work done. What's your move?"*

* **Option A:** Jump in, call everyone out on wasting time, and tell people what to do.  
  -> **+2 Bravery / Orange**
* **Option B:** Watch the chaos unfold quietly, figure out who can actually do what, and drop a solid plan when things cool off.  
  -> **+2 Perseverance / Purple**
* **Option C:** Put your phone down, give it an hour for everyone to vent, then check back in.  
  -> **+2 Patience / Cyan**
* **Option D:** Offer to take on the messiest, hardest part of the project so everyone else calms down.  
  -> **+2 Kindness / Green**

---

### Question 2: Taking the Blame
> *"Someone in authority (a teacher, boss, or parent) calls you out in front of everyone for a mistake you didn't even make. It was actually done by a friend."*

* **Option A:** Speak up right there on the spot and make sure the real story gets out.  
  -> **+2 Justice / Yellow**
* **Option B:** Keep quiet in the moment, but talk to them privately later to clear your name honestly.  
  -> **+2 Integrity / Blue**
* **Option C:** Take a deep breath, accept the heat for now, and analyze why the mix-up happened so you can fix it later.  
  -> **+2 Perseverance / Purple**
* **Option D:** You don't let it mess up your head—you just grind harder and prove yourself through your work.  
  -> **+2 Determination / Red**

---

### Question 3: The Dark Alleyway
> *"You're walking home late at night. You hear quick steps behind you and notice a strange shadow lurking near the corner up ahead. What do you do?"*

* **Option A:** Turn around or face forward with your head up—if something happens, you're meeting it head-on.  
  -> **+2 Bravery / Orange**
* **Option B:** Slow down, duck into a bright spot, and wait quietly to see if they just pass you by.  
  -> **+2 Patience / Cyan**
* **Option C:** Call out or make yourself visible in a friendly, non-threatening way just in case they need help.  
  -> **+2 Kindness / Green**
* **Option D:** Immediately map out two backup routes in your head and cross the street.  
  -> **+2 Perseverance / Purple**

---

### Question 4: The Forgotten Change
> *"You buy something cheap, pay with a small bill, and realize the cashier accidentally handed you back way too much cash."*

* **Option A:** Give it back right away without thinking twice—it's just not yours to keep.  
  -> **+2 Integrity / Blue**
* **Option B:** Point it out nicely so the worker doesn't get their pay docked at the end of the shift.  
  -> **+2 Kindness / Green**
* **Option C:** Mention it because rules are rules, and registers need to balance properly.  
  -> **+2 Justice / Yellow**
* **Option D:** Pause for a second, hold onto it, and wait to see if they notice before saying anything.  
  -> **+2 Patience / Cyan**

---

### Question 5: Total Failure
> *"You spent weeks prepping for something you really cared about—a rank game, an exam, an audition, or a build—and you completely choked."*

* **Option A:** Shake it off, queue back up, or sign up for the next run immediately.  
  -> **+2 Bravery / Orange**
* **Option B:** Pull up your notes, rewatch the VODs, or re-read your work to break down every bad choice you made.  
  -> **+2 Perseverance / Purple**
* **Option C:** Close everything, take a walk, and let yourself rest until your brain is totally clear.  
  -> **+2 Patience / Cyan**
* **Option D:** You refuse to lose like this. You lock in and practice until you physically can't fail next time.  
  -> **+2 Determination / Red**

---

### Question 6: Looking in the Mirror
> *"Late at night, when everything goes quiet and you look back on who you are... what do you hope is true about you?"*

* **Option A:** That you never sold out or cheated your way through life, no matter how easy it would've been.  
  -> **+2 Integrity / Blue**
* **Option B:** That you made life a little easier and warmer for the people around you.  
  -> **+2 Kindness / Green**
* **Option C:** That you stood up for what was fair and didn't let people get away with doing bad stuff.  
  -> **+2 Justice / Yellow**
* **Option D:** That no matter how many times life knocked you down, you never let it break your spirit.  
  -> **+2 Determination / Red**

---

## 4. Results Screen & Text Output

Upon completing Question 6, the UI fades to pitch black (`#000000`). The centered soul emblem pulses in its designated trait color, accompanied by typewriter result text rendered in crisp white and highlight yellow font:

### RED - DETERMINATION
> *"No matter what comes in your path, giving up is never an option. Even when you fall down, your spirit forces you back onto your feet. Your will to see the end is stronger than any wall placed before you."*  
>  
> **You're filled with DETERMINATION.**

### BLUE - INTEGRITY
> *"Your path will be full of obstacles; that's how life works. However, you're sure that you won't need to think about shortcuts, as your choices are already written in your mind. You stick to your morals no matter what."*  
>  
> **You're filled with INTEGRITY.**

### CYAN - PATIENCE
> *"The world around you rushes in a blur of chaos, but you remain still. You take your time to observe and wait for the exact right moment to strike, knowing that quiet endurance conquers speed."*  
>  
> **You're filled with PATIENCE.**

### ORANGE - BRAVERY
> *"Fear is natural, but stepping into the dark anyway is what sets you apart. You speak your mind, act quickly when others hesitate, and charge forward even when your hands are shaking."*  
>  
> **You're filled with BRAVERY.**

### PURPLE - PERSEVERANCE
> *"When life gets tough or unfair, struggle is merely a footnote in your story. You analyze what went wrong, learn from every single mistake, and keep pushing forward until you reach your goal."*  
>  
> **You're filled with PERSEVERANCE.**

### GREEN - KINDNESS
> *"In a world that easily turns cold, your gentle heart acts as a shield for those around you. You care deeply for others and bring warmth to places that have lost their light."*  
>  
> **You're filled with KINDNESS.**

### YELLOW - JUSTICE
> *"An unwavering internal compass guides every step you take. You stand firm against unfairness, hate seeing people taken advantage of, and never hesitate to speak the truth."*  
>  
> **You're filled with JUSTICE.**

---

## 5. Implementation Details

* Clean, efficient code architecture split across `index.html`, `style.css`, and `script.js`.
* Centered image display using the images from `image/` (`Determination.webp`, `Patience.webp`, `Bravery.webp`, `Integrity.webp`, `Persevarance.webp`, `Kindness.webp`, `Justice.webp`).
* Completely free of emojis across documentation and user interface.
