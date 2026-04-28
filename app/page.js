'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false, loading: () => (
  <div className="w-full min-h-[160px] bg-neutral-950 flex items-center justify-center">
    <span className="font-mono text-xs text-neutral-600">Loading editor…</span>
  </div>
)});
import {
  Flame, Trophy, Code2, ArrowRight, Send, BookOpen, Sparkles,
  ChevronLeft, Loader2, Check, X, Zap, Target, Library as LibraryIcon,
  Settings, RotateCw, Lock, Award, Hammer, FolderOpen, Plus, Edit3,
  Trash2, Briefcase, Layers, MoreHorizontal, Play, Mic, MicOff,
  Volume2, Medal, Star, HelpCircle, Terminal, Eye, RefreshCw,
  Share2, Download, ChevronDown, ChevronUp, Shuffle
} from 'lucide-react';

// ============================================================================
// FONTS & STYLES
// ============================================================================
const FONT_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

  .font-display { font-family: 'Bricolage Grotesque', system-ui, sans-serif; letter-spacing: -0.02em; }
  .font-body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
  .font-mono { font-family: 'JetBrains Mono', monospace; }

  .grid-bg {
    background-color: #07090d;
    background-image: radial-gradient(circle at 1px 1px, rgba(52, 211, 153, 0.06) 1px, transparent 0);
    background-size: 28px 28px;
  }

  .card-shadow { box-shadow: 4px 4px 0 0 rgba(52, 211, 153, 0.15); }
  .card-shadow-amber { box-shadow: 4px 4px 0 0 rgba(255, 181, 71, 0.20); }

  @keyframes blink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0; }
  }
  .blink-cursor::after { content: '_'; animation: blink 1s steps(1) infinite; color: #34d399; margin-left: 2px; }

  @keyframes slide-up {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .slide-up { animation: slide-up 0.4s ease-out forwards; }

  @keyframes slide-up-sheet {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
  .slide-up-sheet { animation: slide-up-sheet 0.25s ease-out forwards; }

  textarea.code-input, textarea.text-input {
    -webkit-text-size-adjust: 100%;
    -webkit-appearance: none;
    tab-size: 2;
    -moz-tab-size: 2;
  }

  .scrollbar-slim::-webkit-scrollbar { width: 6px; height: 6px; }
  .scrollbar-slim::-webkit-scrollbar-track { background: transparent; }
  .scrollbar-slim::-webkit-scrollbar-thumb { background: #2a323d; border-radius: 3px; }
`;

// ============================================================================
// DATA
// ============================================================================
const TRACKS = [
  { id: 'python', name: 'Python Foundations', tag: 'The language of AI, data science, and modern jobs', icon: Code2, available: true },
  { id: 'ai', name: 'AI Literacy', tag: 'How AI works, prompt engineering, and ethics — every student needs this', icon: Sparkles, available: true },
  { id: 'web', name: 'Web Builder', tag: 'HTML, CSS, and JavaScript — build real websites from scratch', icon: LibraryIcon, available: true },
  { id: 'data', name: 'Data & Math', tag: 'Use Python to analyze real data — bridges coding and math class', icon: Target, available: true },
  { id: 'robotics', name: 'Robotics & Hardware', tag: 'Program sensors, motors, and physical machines', icon: Zap, available: true },
];

const AGE_GROUPS = [
  { id: 'kid', label: '8 — 12', sublabel: 'Young Builder' },
  { id: 'teen', label: '13 — 17', sublabel: 'Teen Coder' },
  { id: 'adult', label: '18+', sublabel: 'Adult Learner' },
];

const CHEAT_SHEETS = {
  python: [
    { label: 'print()', desc: 'Show output on screen' },
    { label: 'x = 5', desc: 'Store value in variable' },
    { label: 'if x > 3:', desc: 'Run code if condition is true' },
    { label: 'elif / else:', desc: 'Additional conditions' },
    { label: 'for i in range(5):', desc: 'Loop 5 times (0–4)' },
    { label: 'for item in list:', desc: 'Loop through every item' },
    { label: 'def name():', desc: 'Define a reusable function' },
    { label: 'return value', desc: 'Send value back from function' },
    { label: 'len(list)', desc: 'Count items in a list' },
    { label: 'list.append(x)', desc: 'Add x to end of list' },
    { label: 'f"Hello {name}"', desc: 'Embed variable in string' },
    { label: 'int() / str() / float()', desc: 'Convert types' },
  ],
  ai: [
    { label: 'Training data', desc: 'Examples the AI learned from' },
    { label: 'Model', desc: 'The trained AI system' },
    { label: 'Prompt', desc: 'The text you send to an AI' },
    { label: 'Token', desc: 'A chunk of text (≈ word) the AI reads' },
    { label: 'Temperature', desc: 'Controls randomness of AI output' },
    { label: 'Bias', desc: 'Unfair patterns in training data' },
    { label: 'Classification', desc: 'AI deciding which category something is' },
    { label: 'Recommendation', desc: 'AI suggesting based on history' },
    { label: 'Neural network', desc: 'Layers of math that learn patterns' },
    { label: 'Overfitting', desc: 'AI memorized training data, fails on new data' },
  ],
  web: [
    { label: '<h1> to <h6>', desc: 'Headings — h1 is biggest' },
    { label: '<p>', desc: 'Paragraph of text' },
    { label: '<a href="url">', desc: 'Clickable link' },
    { label: '<img src="url" alt="">', desc: 'Display an image' },
    { label: '<div>', desc: 'Generic container block' },
    { label: 'color / background-color', desc: 'CSS text and background colors' },
    { label: 'font-size: 16px', desc: 'CSS text size' },
    { label: 'margin / padding', desc: 'Space outside / inside an element' },
    { label: '.className { }', desc: 'CSS rule for a class' },
    { label: '#idName { }', desc: 'CSS rule for an ID' },
    { label: 'getElementById("id")', desc: 'JS: grab element by ID' },
    { label: '.innerHTML = "text"', desc: 'JS: set element content' },
    { label: 'addEventListener("click", fn)', desc: 'JS: run fn on click' },
  ],
  data: [
    { label: 'sum(list)', desc: 'Add all numbers in list' },
    { label: 'len(list)', desc: 'Count items in list' },
    { label: 'max(list) / min(list)', desc: 'Highest / lowest value' },
    { label: 'sorted(list)', desc: 'Return sorted copy' },
    { label: 'sorted(list, reverse=True)', desc: 'Sort highest first' },
    { label: 'list[:3]', desc: 'First 3 items (slice)' },
    { label: '[x for x in list if x > 0]', desc: 'Filter list in one line' },
    { label: 'dict["key"]', desc: 'Get value from dictionary' },
    { label: 'dict["key"] = val', desc: 'Set/update a dictionary value' },
    { label: 'avg = sum(l)/len(l)', desc: 'Calculate average' },
  ],
  robotics: [
    { label: 'def move_forward():', desc: 'Define a robot action' },
    { label: 'time.sleep(1)', desc: 'Wait 1 second (pause)' },
    { label: 'while True:', desc: 'Loop forever (event loop)' },
    { label: 'if sensor < 20:', desc: 'React to sensor reading' },
    { label: 'return "action"', desc: 'Output a decision string' },
    { label: 'state = {}', desc: 'Dictionary holding robot status' },
    { label: 'log.append(msg)', desc: 'Record to robot log' },
    { label: 'random.randint(a, b)', desc: 'Random number between a and b' },
    { label: 'random.choice([...])', desc: 'Pick random item from list' },
  ],
};

const PYTHON_LESSONS = [
  {
    id: 'py-01',
    title: 'Hello, World!',
    concept: 'Every coder starts here. The `print()` function tells Python to display something. Whatever you put inside the parentheses (in quotes for words) shows up on screen.',
    example: 'print("Hello, World!")\nprint("I am learning to code.")',
    problem: 'Write a program that prints your name on one line and your favorite color on the next line.',
    expectedBehavior: 'Two print statements, two separate lines of output.',
  },
  {
    id: 'py-02',
    title: 'Variables',
    concept: 'A variable is a labeled box that holds a value. Use `=` to put something into the box. Then you can use the label anywhere instead of the value.',
    example: 'name = "Anthony"\nage = 42\nprint(name)\nprint(age)',
    problem: 'Make a variable called `city` with the name of a city. Make another called `population` with a number. Print both.',
    expectedBehavior: 'Two variables created and printed — one text, one number.',
  },
  {
    id: 'py-03',
    title: 'Math',
    concept: 'Python is a calculator. Use `+`, `-`, `*`, `/` for math. You can do math directly inside `print()` or store the result in a variable.',
    example: 'total = 5 + 3\nprint(total)\nprint(10 * 4)',
    problem: 'Calculate how many minutes are in 24 hours and print the result.',
    expectedBehavior: 'Multiplies 24 by 60 (or equivalent) and prints 1440.',
  },
  {
    id: 'py-04',
    title: 'Strings',
    concept: 'Text in Python is called a `string`. You can join strings together with `+`. Use an `f-string` (f"...") to drop variables right inside text.',
    example: 'name = "Margarita"\ngreeting = f"Hello, {name}!"\nprint(greeting)',
    problem: 'Create a variable `pet` with an animal, and print: "My pet is a [animal]." using an f-string.',
    expectedBehavior: 'Uses an f-string or string concatenation to print a sentence including the variable.',
  },
  {
    id: 'py-05',
    title: 'Input',
    concept: 'The `input()` function asks the user a question and waits for them to type. Whatever they type comes back as a string. Note: in this runner, simulate input by assigning the value directly as a variable instead.',
    example: '# In a real program:\n# name = input("What\'s your name? ")\n\n# In the runner, simulate it like this:\nname = "Anthony"\nprint(f"Welcome, {name}.")',
    problem: 'Simulate asking the user for their favorite food by assigning it to a variable called `food`, then print: "I love [food] too!"',
    expectedBehavior: 'Assigns a string to a variable called food and prints it inside a sentence using an f-string or concatenation.',
  },
  {
    id: 'py-06',
    title: 'If Statements',
    concept: 'An `if` statement runs code only when something is true. Use `==` to check if two things are equal. The body of the `if` is indented (4 spaces).',
    example: 'age = 18\nif age >= 18:\n    print("You can vote.")',
    problem: 'Make a variable `temp` set to a number. If `temp` is greater than 80, print "Hot day."',
    expectedBehavior: 'Uses an if statement with a numeric comparison.',
  },
  {
    id: 'py-07',
    title: 'Else and Elif',
    concept: '`else` runs when the `if` is false. `elif` (else-if) checks another condition before falling to `else`. You can chain as many as you need.',
    example: 'score = 75\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("Keep going")',
    problem: 'Check a variable `weather` — if it\'s "sunny", print "Sunglasses on." If "rainy", print "Grab an umbrella." Otherwise print "Just go."',
    expectedBehavior: 'Uses if / elif / else to handle three cases based on a string variable.',
  },
  {
    id: 'py-08',
    title: 'Loops',
    concept: 'A `for` loop repeats code for each item in a sequence. `range(5)` gives you the numbers 0 through 4. Loops are how you handle "do this many times."',
    example: 'for i in range(3):\n    print(f"Round {i}")',
    problem: 'Print the numbers 1 through 10, each on its own line, using a for loop.',
    expectedBehavior: 'Uses a for loop with range() to print numbers 1 to 10.',
  },
  {
    id: 'py-09',
    title: 'Lists',
    concept: 'A `list` stores multiple values in one variable. Use square brackets `[]` and separate items with commas. You can add items with `.append()`, get items by index, and loop through them.',
    example: 'fruits = ["apple", "banana", "mango"]\nfruits.append("grape")\nprint(fruits[0])    # apple\nfor fruit in fruits:\n    print(fruit)',
    problem: 'Create a list of 4 of your favorite things. Add a 5th item with .append(). Print the first item, then loop through and print all of them.',
    expectedBehavior: 'A list of 4 items, .append() adds a 5th, index [0] prints first, for loop prints all.',
  },
  {
    id: 'py-10',
    title: 'Dictionaries',
    concept: 'A `dictionary` stores key-value pairs — like a real dictionary where you look up a word (key) to get its meaning (value). Use curly braces `{}` and access values with the key in square brackets.',
    example: 'person = {\n    "name": "Anthony",\n    "age": 42,\n    "city": "New York"\n}\nprint(person["name"])\nperson["job"] = "builder"',
    problem: 'Create a dictionary about yourself with at least 4 keys. Print two values by key. Then add a new key-value pair and print the whole dictionary.',
    expectedBehavior: 'Dictionary with 4+ keys, two values accessed by key, one new key added, full dictionary printed.',
  },
  {
    id: 'py-11',
    title: 'Functions',
    concept: 'A `function` is a reusable block of code with a name. Define it with `def`. Call it by name. Functions can take `parameters` (inputs) and `return` a result. Write once, use anywhere.',
    example: 'def greet(name, time_of_day):\n    return f"Good {time_of_day}, {name}!"\n\nprint(greet("Maria", "morning"))\nprint(greet("Leo", "evening"))',
    problem: 'Write a function called `describe_item` that takes a `name` and `price` and returns a string like "The [name] costs $[price]." Call it at least 3 times with different arguments.',
    expectedBehavior: 'A function with 2 parameters that returns a formatted string, called 3+ times with different values.',
  },
  {
    id: 'py-12',
    title: 'Error Handling',
    concept: '`try` / `except` catches errors so your program doesn\'t crash. Put risky code in `try`. If it fails, `except` runs instead. This is how professional code handles the unexpected.',
    example: 'try:\n    number = int("abc")   # this will fail!\n    print(number)\nexcept ValueError:\n    print("That wasn\'t a valid number.")\n\nprint("Program keeps running!")',
    problem: 'Write code that tries to divide 100 by a variable. Set the variable to 0 first (which causes a ZeroDivisionError). Catch the error and print a friendly message. Then show the program continues.',
    expectedBehavior: 'try/except block catching ZeroDivisionError, friendly error message printed, code after the block also runs.',
  },
  {
    id: 'py-cap',
    title: '🏆 Capstone: Text Adventure',
    concept: 'You\'ve learned print, variables, math, strings, input, if/elif/else, loops, lists, dictionaries, functions, and error handling. Now build something real that uses all of it.',
    example: 'def show_room(room):\n    print(f"\\n=== {room[\'name\']} ===")\n    print(room[\'description\'])\n    print("Exits:", ", ".join(room[\'exits\']))\n\nrooms = {\n    "start": {"name": "The Hallway", "description": "Dimly lit.", "exits": ["left", "right"]}\n}\nshow_room(rooms["start"])',
    problem: 'Build a text adventure with at least 3 "rooms" stored as a dictionary of dictionaries. Each room has a name, description, and exits list. Write a function to display a room. Let the player "move" between rooms using variables to track location.',
    expectedBehavior: 'Dictionary with 3+ rooms, each with name/description/exits. A display function. A variable tracking current room. Some form of movement between rooms.',
  },
];

const AI_LESSONS = [
  {
    id: 'ai-01',
    title: 'What Is AI?',
    concept: 'Artificial Intelligence is software that learns from examples instead of being explicitly programmed. A regular program follows rules you write. An AI learns its own rules by studying thousands of examples.',
    example: '# Traditional program — rules written by hand\ndef is_spam(email):\n    if "free money" in email:\n        return True\n    return False\n\n# An AI would LEARN this pattern\n# from 10,000 examples — no rules written',
    problem: 'Write a function called `classify_weather(temp)` that uses if/else rules to return "hot", "warm", "cool", or "cold". This is exactly how early AI worked — hand-coded rules.',
    expectedBehavior: 'A function that takes a temperature number and returns one of four string labels based on numeric conditions.',
  },
  {
    id: 'ai-02',
    title: 'Training Data',
    concept: '`Training data` is a collection of examples with known answers that an AI learns from. The more quality data, the smarter the AI. Bad or biased data creates a bad AI — "garbage in, garbage out."',
    example: '# Training data: list of (input, label) pairs\ntraining_data = [\n    ("sunny and 85 degrees", "beach day"),\n    ("rainy and 50 degrees", "stay inside"),\n    ("cloudy and 70 degrees", "maybe outside"),\n]',
    problem: 'Create a list called `training_data` with at least 5 tuples. Each tuple should be (description, label). Pick any topic — movies, food, sports.',
    expectedBehavior: 'A list of at least 5 (description, label) tuples on a consistent topic.',
  },
  {
    id: 'ai-03',
    title: 'Prompt Engineering',
    concept: 'A `prompt` is the instruction you give to an AI. Better prompts get better results. Prompt engineering is the skill of writing clear, specific instructions so AI does exactly what you want.',
    example: '# Weak prompt — too vague\nprompt_bad = "write something about dogs"\n\n# Strong prompt — specific, with context and format\nprompt_good = """\nWrite 2 fun facts about golden retrievers\nfor a 10-year-old. Use simple words.\nFormat as a numbered list.\n"""',
    problem: 'Create two variables: `weak_prompt` and `strong_prompt`. Both ask AI to help with something related to your project, but `strong_prompt` is specific, gives context, and says what format you want.',
    expectedBehavior: 'Two string variables where strong_prompt is clearly more detailed and specific than weak_prompt.',
  },
  {
    id: 'ai-04',
    title: 'AI Ethics & Bias',
    concept: 'AI can be unfair if trained on unfair data. `Bias` means the AI treats some groups worse than others. If your training data reflects a prejudice, the AI will learn that prejudice.',
    example: '# Biased training data — outcomes tied to names, not skill\nbiased_data = [\n    ("John", "hired"), ("Maria", "rejected"),\n    ("Mike", "hired"), ("Priya", "rejected"),\n]\n\n# Fair data — outcomes tied only to skill\nfair_data = [\n    ("expert coder", "hired"),\n    ("beginner coder", "training"),\n]',
    problem: 'Create a list called `fair_hiring_data` with 6 entries where each tuple is (skill_level, outcome). Make sure outcomes vary based only on skill, not names.',
    expectedBehavior: 'A list of 6 (skill_level, outcome) tuples where the pattern is based purely on skill level, not names or demographics.',
  },
  {
    id: 'ai-05',
    title: 'How Chatbots Work',
    concept: 'Simple chatbots match keywords using `if/else`. Advanced ones like ChatGPT use neural networks trained on billions of sentences. Both start the same way — mapping inputs to outputs.',
    example: 'def chatbot(message):\n    message = message.lower()\n    if "hello" in message:\n        return "Hey! How can I help?"\n    elif "help" in message:\n        return "Sure — what do you need?"\n    elif "bye" in message:\n        return "See you later!"\n    else:\n        return "I\'m not sure about that yet."',
    problem: 'Build a `chatbot(message)` function that handles at least 5 different inputs and has a default fallback. Make the topic relevant to your project.',
    expectedBehavior: 'A function with at least 4 elif branches plus else, returning different strings based on keywords in the input.',
  },
  {
    id: 'ai-07',
    title: 'How AI Models Learn',
    concept: 'AI models improve through `training` — they see examples, make a guess, check if it was wrong, and adjust. This process (called gradient descent) repeats millions of times until the model gets good.',
    example: '# Simulating learning from mistakes\nguess = 50\ncorrect_answer = 80\n\nfor round in range(5):\n    error = correct_answer - guess\n    guess = guess + (error * 0.3)   # adjust by 30% of the error\n    print(f"Round {round+1}: guess={guess:.1f}, error={error:.1f}")',
    problem: 'Write a learning simulation: start with a `guess` of 0, a `target` of 100, and a `learning_rate` of 0.2. Loop 8 times, each time adjusting guess by (target - guess) * learning_rate. Print each step.',
    expectedBehavior: 'A loop of 8 iterations where guess progressively approaches target by applying a learning rate to the error.',
  },
  {
    id: 'ai-08',
    title: '🏆 Capstone: Smart FAQ Bot',
    concept: 'You know what AI is, how it learns, prompt engineering, ethics, chatbots, and real-world applications. Now build a smart FAQ bot that uses everything.',
    example: 'faq = {\n    "hours": "We are open Mon-Fri 9am-5pm.",\n    "price": "Our service is free for students.",\n    "contact": "Email us at hello@forge.dev",\n}\n\ndef answer(question):\n    q = question.lower()\n    for key, answer in faq.items():\n        if key in q:\n            return answer\n    return "I don\'t know that yet — try rephrasing?"',
    problem: 'Build a FAQ bot for your real project. Create a dictionary with at least 6 topic-answer pairs. Write an `answer(question)` function that searches the dictionary for matching keywords and returns the right answer, or a helpful fallback.',
    expectedBehavior: 'A dictionary with 6+ entries, an answer() function that does keyword matching, a fallback for unknown questions, and at least 3 test calls showing it works.',
  },
  {
    id: 'ai-06',
    title: 'AI in the Real World',
    concept: 'AI is already in: spam filters, Netflix recommendations, Google Search, autocorrect, self-driving cars, and medical diagnosis. Every one started with someone writing code like you\'re learning now.',
    example: 'ai_applications = {\n    "spotify": "recommends songs from listening history",\n    "gmail": "filters spam automatically",\n    "google_maps": "predicts traffic in real time",\n    "netflix": "suggests shows you\'ll like",\n    "face_id": "recognizes your face to unlock",\n}',
    problem: 'Create a dictionary called `ai_in_my_life` with at least 6 AI tools you actually use. Keys are tool names, values describe what the AI does in each one.',
    expectedBehavior: 'A dictionary with at least 6 real tool names mapped to descriptions of their AI functionality.',
  },
];

const WEB_LESSONS = [
  {
    id: 'web-01',
    title: 'HTML Structure',
    concept: 'HTML is the skeleton of every website. Tags like `<h1>`, `<p>`, and `<div>` define what content IS. Every website you\'ve ever visited is built on this.',
    example: '<!DOCTYPE html>\n<html>\n  <head>\n    <title>My Page</title>\n  </head>\n  <body>\n    <h1>Hello, World!</h1>\n    <p>This is a paragraph.</p>\n  </body>\n</html>',
    problem: 'Write a full HTML page with a title tag, an h1 heading with your name, and a paragraph describing what you want to build.',
    expectedBehavior: 'Valid HTML with DOCTYPE, html, head with title, and body containing at least h1 and p tags.',
  },
  {
    id: 'web-02',
    title: 'Headings & Text',
    concept: 'HTML has 6 heading levels: `<h1>` (biggest) to `<h6>` (smallest). Use `<p>` for paragraphs, `<strong>` for bold, `<em>` for italic. These tell browsers — and Google — what matters.',
    example: '<h1>Main Title</h1>\n<h2>Section One</h2>\n<p>This is <strong>bold</strong> and this is <em>italic</em>.</p>\n<h2>Section Two</h2>\n<p>Another paragraph here.</p>',
    problem: 'Build a page for your project with one h1, two h2 subheadings, a paragraph under each, and at least one use of strong or em.',
    expectedBehavior: 'HTML with h1, at least 2 h2s, paragraphs under each, and at least one strong or em tag.',
  },
  {
    id: 'web-03',
    title: 'Links & Images',
    concept: '`<a href="...">` creates links. `<img src="..." alt="...">` adds images. These two tags connect the entire internet — every click and every photo uses them.',
    example: '<a href="https://google.com">Visit Google</a>\n\n<img src="photo.jpg" alt="A scenic mountain view" />\n\n<a href="about.html">About Me</a>',
    problem: 'Create a page with two links (one to an external site, one to "contact.html") and one image with a descriptive alt text.',
    expectedBehavior: 'An anchor with a full URL, an anchor linking to a local page, and an img tag with a non-empty alt attribute.',
  },
  {
    id: 'web-04',
    title: 'CSS Basics',
    concept: 'CSS styles your HTML. You target elements with `selectors` and set `properties`. CSS is what transforms plain text into beautiful websites.',
    example: '<style>\n  h1 {\n    color: navy;\n    font-size: 48px;\n  }\n  p {\n    color: #555;\n    line-height: 1.6;\n  }\n  body {\n    background-color: #f9f9f9;\n  }\n</style>',
    problem: 'Write CSS that gives your h1 a color and font-size, paragraphs a color and line-height, and the body a background-color.',
    expectedBehavior: 'CSS with 3 selectors, each with at least 2 properties, covering h1, p, and body.',
  },
  {
    id: 'web-05',
    title: 'Classes & IDs',
    concept: '`class` styles groups of elements. `id` targets exactly one. In CSS, classes use `.name` and IDs use `#name`. This is how you control exactly what gets which style.',
    example: '<p class="highlight">Highlighted text.</p>\n<p class="highlight">Also highlighted.</p>\n<p id="footer">Footer note.</p>\n\n<style>\n  .highlight { background: yellow; padding: 4px; }\n  #footer { font-size: 12px; color: gray; }\n</style>',
    problem: 'Build a page with at least 2 elements sharing a class and 1 element with a unique ID. Style each differently in CSS.',
    expectedBehavior: 'A class applied to multiple elements and an id on one element, both styled differently in CSS.',
  },
  {
    id: 'web-06',
    title: 'JavaScript Basics',
    concept: 'JavaScript makes pages interactive. It runs in the browser and can change HTML, respond to clicks, and more. `document.getElementById()` grabs an element; `.innerHTML` changes its content.',
    example: '<button onclick="greet()">Click me</button>\n<p id="message"></p>\n\n<script>\n  function greet() {\n    document.getElementById("message").innerHTML\n      = "Hello from JavaScript!";\n  }\n</script>',
    problem: 'Create a button that when clicked, shows a custom message related to your project inside a paragraph element.',
    expectedBehavior: 'A button with onclick calling a JS function that sets innerHTML on an element retrieved by getElementById.',
  },
  {
    id: 'web-07',
    title: 'Forms & Input',
    concept: 'Forms let users type things into your webpage. `<input>` captures text, `<textarea>` captures longer text, and `<form>` wraps them together. You can read what they typed with JavaScript.',
    example: '<form onsubmit="handleSubmit(event)">\n  <input type="text" id="nameInput" placeholder="Your name">\n  <button type="submit">Submit</button>\n</form>\n<p id="output"></p>\n\n<script>\n  function handleSubmit(e) {\n    e.preventDefault();\n    const name = document.getElementById("nameInput").value;\n    document.getElementById("output").innerHTML = "Hello, " + name + "!";\n  }\n</script>',
    problem: 'Build a form with a text input and submit button. When submitted, display a personalized message using the value entered.',
    expectedBehavior: 'A form with an input and submit button; onsubmit reads the input value and displays it in a paragraph using innerHTML.',
  },
  {
    id: 'web-08',
    title: 'JavaScript Events',
    concept: 'Events are things that happen on a page — clicks, key presses, mouse movement. You can "listen" for any event and run code when it fires. `addEventListener` is the pro way to handle events.',
    example: '<button id="myBtn">Hover or click me!</button>\n<p id="status">Waiting...</p>\n\n<script>\n  const btn = document.getElementById("myBtn");\n  const status = document.getElementById("status");\n\n  btn.addEventListener("click", () => {\n    status.innerHTML = "You clicked!";\n  });\n  btn.addEventListener("mouseover", () => {\n    status.innerHTML = "Mouse is over the button.";\n  });\n</script>',
    problem: 'Create an element that reacts to at least 2 different events (e.g., click and mouseover) using addEventListener.',
    expectedBehavior: 'An element with 2 addEventListener calls for different events, each updating visible text on the page.',
  },
  {
    id: 'web-cap',
    title: 'Capstone: Personal Portfolio',
    concept: 'You now know HTML, CSS, and JavaScript. Time to build a real portfolio page — something you can actually show people. This should have your name, a short bio, your skills, and a contact form that responds when submitted.',
    example: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My Portfolio</title>\n  <style>\n    body { font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }\n    .skill { background: #e0f2fe; padding: 4px 8px; border-radius: 4px; margin: 4px; display: inline-block; }\n  </style>\n</head>\n<body>\n  <h1>Alex Rivera</h1>\n  <p>16-year-old web developer and AI enthusiast.</p>\n  <h2>Skills</h2>\n  <span class="skill">HTML</span><span class="skill">CSS</span><span class="skill">JavaScript</span>\n  <h2>Contact Me</h2>\n  <form onsubmit="send(event)">\n    <input type="text" id="msg" placeholder="Leave a message">\n    <button type="submit">Send</button>\n  </form>\n  <p id="reply"></p>\n  <script>\n    function send(e) {\n      e.preventDefault();\n      document.getElementById("reply").innerHTML = "Thanks! I will get back to you.";\n    }\n  </script>\n</body>\n</html>',
    problem: 'Build a complete personal portfolio page with: your name as h1, a short bio paragraph, a skills section using classes, and a contact form that shows a thank-you message on submit.',
    expectedBehavior: 'An h1 with a name, a paragraph bio, at least 3 skill elements with a shared class, and a form with onsubmit that displays a confirmation message.',
  },
];

const DATA_LESSONS = [
  {
    id: 'data-01',
    title: 'What Is Data?',
    concept: 'Data is information stored in a structured way. Numbers, text, dates, true/false — everything a computer stores is data. Python organizes data into `variables`, `lists`, and `dictionaries`.',
    example: 'name = "Maya"           # string\nage = 14                # int\ngpa = 3.85              # float\nhonors = True           # bool\nscores = [95, 87, 92]   # list',
    problem: 'Create 5 variables representing a student: name (string), age (int), GPA (float), on honor roll (bool), and a list of 3 test scores.',
    expectedBehavior: 'Five variables using string, int, float, bool, and list types, all printed.',
  },
  {
    id: 'data-02',
    title: 'Lists of Data',
    concept: 'A `list` stores multiple values in order. Access items by position starting at 0. Every spreadsheet column is a list — lists are the foundation of all data analysis.',
    example: 'temps = [72, 68, 75, 80, 65, 70, 77]\nprint(temps[0])    # first: 72\nprint(temps[-1])   # last: 77\nprint(len(temps))  # count: 7',
    problem: 'Create a list called `test_scores` with 7 numbers. Print the first score, the last score, and the total count.',
    expectedBehavior: 'A list of 7 numbers with print statements for index 0, index -1, and len().',
  },
  {
    id: 'data-03',
    title: 'Filtering with Loops',
    concept: 'Loops let you process every row in a dataset. Combine with `if` to filter — this is how analysts examine thousands of records, finding only the ones that match criteria.',
    example: 'scores = [88, 72, 95, 61, 79, 90, 55]\nfor score in scores:\n    if score >= 90:\n        print(f"{score} — A")\n    elif score >= 80:\n        print(f"{score} — B")',
    problem: 'Loop through a list of 8 temperature numbers. Print each labeled "hot" (above 85), "warm" (70–85), or "cool" (below 70).',
    expectedBehavior: 'A for loop over 8 numbers with if/elif/else printing each value with a label.',
  },
  {
    id: 'data-04',
    title: 'Average & Sum',
    concept: '`sum()` adds all items. Dividing by `len()` gives the average. These two operations are the backbone of statistics — from school grades to stock markets.',
    example: 'scores = [85, 92, 78, 95, 88]\ntotal = sum(scores)\ncount = len(scores)\naverage = total / count\nprint(f"Average: {average:.1f}")',
    problem: 'Create a list of 6 numbers. Calculate and print the total, count, and average. Format the average to 2 decimal places.',
    expectedBehavior: 'Uses sum() and len() on a 6-item list, prints total, count, and average formatted to 2 decimal places.',
  },
  {
    id: 'data-05',
    title: 'Max, Min & Range',
    concept: '`max()` finds the highest value, `min()` finds the lowest. The data range is max minus min. These show how extreme data gets — essential in science, sports, and finance.',
    example: 'temps = [68, 72, 81, 65, 78, 90, 61]\nhigh = max(temps)\nlow = min(temps)\nspread = high - low\nprint(f"High: {high}, Low: {low}, Range: {spread}")',
    problem: 'Create a list of 8 values. Find and print the maximum, minimum, range, and average. Label each output clearly.',
    expectedBehavior: 'Uses max(), min(), subtraction for range, and sum()/len() for average — all printed with labels.',
  },
  {
    id: 'data-06',
    title: 'Sorting Data',
    concept: '`sorted()` returns a new sorted list. Add `reverse=True` to go highest-to-lowest. Sorting is how leaderboards, search results, and charts are built.',
    example: 'scores = [78, 95, 61, 88, 72, 99, 55]\nasc = sorted(scores)\ndesc = sorted(scores, reverse=True)\nprint("Top 3:", desc[:3])',
    problem: 'Create a list of 7 numbers. Print it sorted ascending and descending. Then print just the top 3.',
    expectedBehavior: 'Uses sorted() both ways and [:3] slice to show top 3.',
  },
  {
    id: 'data-07',
    title: 'Dictionaries',
    concept: 'A dictionary stores data as key-value pairs. Instead of `scores[0]`, you use `scores["Alice"]`. It is perfect for named data — students, products, settings, anything with a label.',
    example: 'student = {\n  "name": "Jordan",\n  "grade": 10,\n  "gpa": 3.9,\n  "clubs": ["robotics", "chess"]\n}\nprint(student["name"])\nprint(student["clubs"][0])\nstudent["gpa"] = 4.0\nprint(student)',
    problem: 'Create a dictionary for a student with at least 4 keys. Update one value. Print the whole dictionary and one specific key.',
    expectedBehavior: 'A dict with 4+ keys, one value updated, and at least 2 print statements.',
  },
  {
    id: 'data-08',
    title: 'Filtering Data',
    concept: 'Filtering means keeping only data that meets a condition. A list comprehension does this in one line: `[x for x in data if x > 50]`. This is how search engines and analytics tools work.',
    example: 'grades = [55, 72, 88, 44, 91, 63, 78, 39]\npassing = [g for g in grades if g >= 60]\nfailing = [g for g in grades if g < 60]\nprint("Passing:", passing)\nprint("Failing:", failing)\nprint("Pass rate:", len(passing) / len(grades) * 100, "%")',
    problem: 'Create a list of 10 grades. Filter into passing (>=60) and failing (<60). Print both lists and the pass rate.',
    expectedBehavior: 'Uses list comprehensions with conditions to split data into two lists, plus calculates a percentage.',
  },
  {
    id: 'data-cap',
    title: 'Capstone: Student Report Card',
    concept: 'You know variables, lists, dictionaries, loops, sorting, and filtering. Now combine them all to build a full student report card — the kind schools actually use.',
    example: 'students = [\n  {"name": "Zara", "scores": [88, 92, 79, 95]},\n  {"name": "Marcus", "scores": [72, 65, 80, 71]},\n  {"name": "Priya", "scores": [99, 97, 95, 100]},\n]\n\nfor s in students:\n  avg = sum(s["scores"]) / len(s["scores"])\n  grade = "A" if avg >= 90 else "B" if avg >= 80 else "C"\n  print(f"{s[\'name\']}: avg={avg:.1f}, grade={grade}")\n\ntop = sorted(students, key=lambda s: sum(s["scores"]), reverse=True)[0]\nprint("Top student:", top["name"])',
    problem: 'Build a report card for at least 3 students. Each student has a name and list of 4 scores. Calculate and print each student\'s average and letter grade (A/B/C). Then find and print the top student.',
    expectedBehavior: 'A list of dicts with names and scores. Loop calculates average and grade per student. sorted() or max() finds the top student.',
  },
];

const ROBOTICS_LESSONS = [
  {
    id: 'rob-01',
    title: 'Robots & Code',
    concept: 'Every robot has three parts: `sensors` (inputs), a `controller` (code brain), and `actuators` (outputs that move/act). Python programs NASA rovers, warehouse robots, and more.',
    example: 'light_level = 80   # sensor reading (0-100)\n\nif light_level > 70:\n    action = "move forward"\nelif light_level > 30:\n    action = "slow down"\nelse:\n    action = "stop"\n\nprint(f"Robot action: {action}")',
    problem: 'Write robot logic with a variable `obstacle_distance` (cm). Above 50: "full speed". 20–50: "slow down". Under 20: "stop and reverse".',
    expectedBehavior: 'A variable and if/elif/else producing three different action strings based on numeric ranges.',
  },
  {
    id: 'rob-02',
    title: 'Sensor Readings',
    concept: 'Robots constantly check sensors in loops. A loop that keeps reading until something important happens is how every autonomous vehicle, drone, and robot stays aware of its environment.',
    example: 'readings = [23, 31, 28, 35, 29, 40]\nfor i, temp in enumerate(readings):\n    print(f"Reading {i+1}: {temp}°C")\n\nprint(f"Average: {sum(readings)/len(readings):.1f}°C")',
    problem: 'Create a list of 6 sensor readings. Loop through them printing each with its number. Then print the average, max, and min.',
    expectedBehavior: 'A for loop with enumerate printing each reading, followed by average, max, and min calculations.',
  },
  {
    id: 'rob-03',
    title: 'Functions for Actions',
    concept: 'Robot actions are perfect for `functions` — each function is one reusable action. Real robot code is hundreds of functions working together. Modular = easier to fix and reuse.',
    example: 'def move_forward(speed):\n    print(f"Moving at {speed}% speed")\n\ndef turn(degrees):\n    print(f"Turning {degrees}°")\n\ndef stop():\n    print("Stopped")\n\nmove_forward(75)\nturn(90)\nstop()',
    problem: 'Write 3 robot action functions for your own robot concept. Call each at least twice with different arguments.',
    expectedBehavior: 'Three defined functions each with at least one parameter, called twice each with different values.',
  },
  {
    id: 'rob-04',
    title: 'State & Memory',
    concept: 'Robots remember things — battery level, distance traveled, whether a door is open. Variables that track the current situation are called `state`. Good robot code always knows its own state.',
    example: 'battery = 100\ndistance = 0\n\nfor step in range(4):\n    battery -= 15\n    distance += 5\n    print(f"Step {step+1}: Battery={battery}%, Distance={distance}m")',
    problem: 'Create 3 state variables for a robot. Write a loop that runs 5 times, updates all state variables each step, and prints the full state.',
    expectedBehavior: 'Three state variables updated inside a 5-iteration loop with all state values printed each iteration.',
  },
  {
    id: 'rob-05',
    title: 'Decision Trees',
    concept: 'Robots decide based on multiple conditions at once. Combining `if/elif/else` with multiple sensor inputs creates a `decision tree` — the same logic in self-driving cars, just with more branches.',
    example: 'def navigate(distance, battery, obstacle):\n    if battery < 10:\n        return "return to base"\n    elif obstacle and distance < 30:\n        return "reroute"\n    elif distance < 10:\n        return "slow down"\n    else:\n        return "full speed"',
    problem: 'Write `robot_decision(sensor1, sensor2, battery)` with at least 4 conditions combining multiple inputs, each returning a different action string.',
    expectedBehavior: 'A function with 3 parameters and at least 4 elif/else branches that combine parameters in their conditions.',
  },
  {
    id: 'rob-06',
    title: 'Build a Robot Program',
    concept: 'Real robots combine everything: state, sensor loops, decisions, and actions. This `event loop` keeps running — reading, deciding, acting — until shut down. You\'ve learned every piece.',
    example: 'def get_sensors():\n    return {"temp": 35, "distance": 45, "battery": 80}\n\ndef decide(sensors):\n    if sensors["battery"] < 20:\n        return "charge"\n    elif sensors["distance"] < 20:\n        return "stop"\n    return "move"\n\nprint(decide(get_sensors()))',
    problem: 'Build a mini robot program: a `get_sensors()` function returning a dict of 3 readings, a `decide(sensors)` function returning an action. Call both and print the result.',
    expectedBehavior: 'get_sensors returns a 3-key dict, decide takes that dict and returns an action string, both called with output printed.',
  },
  {
    id: 'rob-07',
    title: 'Robot Memory & Logging',
    concept: 'Real robots keep a log — a history of what they did and when. A list acts as the robot\'s memory: every action gets appended. This is how engineers debug a robot after a mission.',
    example: 'log = []\n\ndef act(action, sensor_val):\n    entry = f"Action: {action} | Sensor: {sensor_val}"\n    log.append(entry)\n\nact("move", 80)\nact("slow down", 25)\nact("stop", 8)\n\nprint("Robot Log:")\nfor entry in log:\n    print(" -", entry)',
    problem: 'Build a robot that performs 5 different actions based on sensor values and logs each one. Print the full log at the end.',
    expectedBehavior: 'A list used as a log, 5 calls to an act/log function with different values, full log printed with a loop.',
  },
  {
    id: 'rob-cap',
    title: 'Capstone: Autonomous Robot Simulator',
    concept: 'Combine everything: sensors, decisions, state tracking, and logging. Build a simulator that runs a robot through a full mission — reading the environment, making smart choices, and recording every move.',
    example: 'import random\n\nstate = {"battery": 100, "position": 0, "log": []}\n\ndef read_sensors():\n    return {"obstacle": random.choice([True, False]), "distance": random.randint(5, 100)}\n\ndef decide(sensors, state):\n    if state["battery"] < 15:\n        return "return_home"\n    elif sensors["obstacle"] and sensors["distance"] < 20:\n        return "reroute"\n    return "advance"\n\nfor step in range(5):\n    sensors = read_sensors()\n    action = decide(sensors, state)\n    state["battery"] -= 10\n    state["position"] += 1 if action == "advance" else 0\n    state["log"].append(f"Step {step+1}: {action}")\n\nprint("Final state:", state["position"], "units moved")\nfor entry in state["log"]:\n    print(entry)',
    problem: 'Build a robot simulator that runs for at least 5 steps. Each step: read sensors (use random values), decide an action, update state (battery, position), and log the action. Print the final state and full log.',
    expectedBehavior: 'A loop of 5+ steps, each with sensor reading, decision function, state updates to at least 2 fields, and a log list — all printed at end.',
  },
];

function getLessonsForTrack(track) {
  switch (track) {
    case 'ai': return AI_LESSONS;
    case 'web': return WEB_LESSONS;
    case 'data': return DATA_LESSONS;
    case 'robotics': return ROBOTICS_LESSONS;
    default: return PYTHON_LESSONS;
  }
}

function getLanguageForTrack(track) {
  switch (track) {
    case 'web': return 'HTML/CSS/JavaScript';
    default: return 'Python';
  }
}

// ============================================================================
// STORAGE — uses localStorage in Next.js
// ============================================================================
const STORAGE_KEY = 'forge-user-v2';

async function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const u = JSON.parse(raw);
    return {
      ...u,
      projects: u.projects || [],
      activeProjectId: u.activeProjectId || null,
      appliedLessons: u.appliedLessons || {},
      customizedProblems: u.customizedProblems || {},
    };
  } catch {
    return null;
  }
}

async function saveUser(user) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch (e) { console.error('Save failed', e); }
}

async function clearUser() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { console.error('Clear failed', e); }
}

// ============================================================================
// GAME LOGIC
// ============================================================================
const todayStr = () => new Date().toISOString().split('T')[0];
const computeLevel = (xp) => Math.floor(xp / 200) + 1;
const xpInCurrentLevel = (xp) => xp % 200;
const xpNeededPerLevel = 200;
const newId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

function applyDailyVisit(user) {
  const today = todayStr();
  if (user.lastActive === today) return user;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const newStreak = user.lastActive === yesterday ? user.streak + 1 : 1;
  return { ...user, lastActive: today, streak: newStreak };
}

// ============================================================================
// CLAUDE API CALLS — routed through /api/claude to avoid CORS
// ============================================================================
async function callClaude(prompt) {
  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  const data = await response.json();
  return data.result;
}

const toneFor = {
  kid: 'an enthusiastic, simple, encouraging tutor for a young learner (8-12). Use short sentences and friendly language.',
  teen: 'a direct, no-BS tutor for a teenager (13-17). Be modern and clear, no condescension.',
  adult: 'a sharp, respectful peer tutor for an adult learner. Be precise and treat them like a professional.',
};

async function customizeProblemForProject(lesson, project, ageGroup) {
  const prompt = `You are ${toneFor[ageGroup]}.

The student is learning Python.

LESSON: "${lesson.title}"
CONCEPT: ${lesson.concept}
ORIGINAL GENERIC PROBLEM: ${lesson.problem}

The student has a real project they want to advance:
PROJECT: ${project.name}
DESCRIPTION: ${project.description}

Rewrite the practice problem so it applies the SAME concept (${lesson.title}) but in a way that genuinely advances their project. Keep it small (5-15 lines of Python achievable for a learner). The problem should:
- Apply the lesson concept (${lesson.title})
- Tie meaningfully to their project (not just rename variables)
- Be a tiny piece of code, not a full feature
- Be specific enough that you could grade it

Respond with ONLY valid JSON, no markdown fences, no prose:
{"problem": "Custom problem (1-2 sentences) that applies the concept to their project", "expectedBehavior": "What a correct solution should do (1 sentence)"}`;
  return await callClaude(prompt);
}

async function gradeCode(lesson, userCode, ageGroup, projectContext = null, track = 'python') {
  const lang = getLanguageForTrack(track);
  const projectBlock = projectContext
    ? `\n\nPROJECT CONTEXT: The student is applying this lesson to their real project "${projectContext.name}" (${projectContext.description}). Be encouraging about how this small step advances their project.`
    : '';

  const prompt = `You are ${toneFor[ageGroup]}. Evaluate the student's ${lang} submission.

LESSON: "${lesson.title}"
CONCEPT: ${lesson.concept}
PROBLEM: ${lesson.problem}
EXPECTED BEHAVIOR: ${lesson.expectedBehavior}${projectBlock}

STUDENT CODE:
\`\`\`
${userCode}
\`\`\`

Be lenient on style and variable names. Mark "correct" true if their code clearly addresses the problem and would run without errors.

Respond with ONLY valid JSON, no markdown fences, no prose:
{"correct": true|false, "feedback": "2-3 sentences of specific, encouraging, age-appropriate feedback", "hint": "one short hint if incorrect, otherwise null"}`;

  return await callClaude(prompt);
}

async function generateLesson(ageGroup, completedTitles, track = 'python') {
  const lang = getLanguageForTrack(track);
  const trackObj = TRACKS.find(t => t.id === track);
  const prompt = `Generate the next ${lang} lesson for a "${trackObj?.name}" track learner who has completed: ${completedTitles.join(', ')}.

Tone: ${toneFor[ageGroup]}

Pick the next logical Python topic that builds on what they've learned. Keep it bite-sized.

Respond with ONLY valid JSON, no markdown fences:
{
  "id": "py-gen-${Date.now()}",
  "title": "Short clear title (2-4 words)",
  "concept": "2-3 sentences. Use backticks around code terms.",
  "example": "Working Python code example (3-6 lines, use \\n)",
  "problem": "Practice problem (1-2 sentences)",
  "expectedBehavior": "What a correct solution should do (1 sentence)"
}`;
  return await callClaude(prompt);
}

async function generateQuizQuestion(lesson, ageGroup) {
  const prompt = `You are a quiz generator. Create ONE multiple choice question testing this concept:

LESSON: "${lesson.title}"
CONCEPT: ${lesson.concept}
TONE: ${toneFor[ageGroup]}

Respond ONLY with valid JSON, no markdown:
{
  "question": "Clear question testing the concept (1 sentence)",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct": 0,
  "explanation": "Why this is correct (1 sentence, encouraging tone)"
}
The "correct" field is the 0-based index of the right answer.`;
  return await callClaude(prompt);
}

async function generateWalkthrough(lesson, userCode, ageGroup) {
  const prompt = `You are ${toneFor[ageGroup]}. A student is stuck on this problem and has tried multiple times.

LESSON: "${lesson.title}"
PROBLEM: ${lesson.problem}
THEIR CODE SO FAR:
\`\`\`
${userCode || '(nothing written yet)'}
\`\`\`

Break the solution into 3 small numbered steps. Each step should be one simple action they can take right now.
Keep it short — max 2 lines per step. Don't give the full answer, just guide them.

Respond in plain text, no JSON, no markdown fences.`;
  return await callClaude(prompt);
}

async function generateDailyChallenge(ageGroup, level) {
  const prompt = `Generate a fresh daily Python coding challenge.

Tone: ${toneFor[ageGroup]}
Difficulty: appropriate for level ${level}

Make it fun and small — solvable in 5 minutes. Pick a unique fun topic.

Respond with ONLY valid JSON, no markdown fences:
{
  "id": "challenge-${todayStr()}",
  "title": "Challenge name (3-5 words)",
  "concept": "1 sentence on the relevant idea",
  "example": "Tiny code hint (2-4 lines, use \\n)",
  "problem": "Challenge description (1-2 sentences)",
  "expectedBehavior": "Success criteria (1 sentence)"
}`;
  return await callClaude(prompt);
}

// ============================================================================
// SHARED COMPONENTS
// ============================================================================
function Logo({ size = 'md' }) {
  const sizes = { sm: 'text-xl', md: 'text-3xl', lg: 'text-5xl' };
  return (
    <div className={`font-display font-bold ${sizes[size]} text-neutral-100 tracking-tight flex items-center gap-2`}>
      <span className="text-emerald-400">▲</span>
      <span>FORGE</span>
    </div>
  );
}

function StatPill({ icon: Icon, label, value, color = 'lime' }) {
  const colorMap = {
    lime: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/8',
    amber: 'text-amber-400 border-amber-400/30 bg-amber-400/5',
    neutral: 'text-neutral-300 border-neutral-700 bg-neutral-900',
  };
  return (
    <div className={`flex items-center gap-2 px-3 py-2 border rounded-lg ${colorMap[color]} font-mono text-sm`}>
      <Icon size={16} />
      <span className="font-bold">{value}</span>
      <span className="text-xs opacity-70 uppercase tracking-wider">{label}</span>
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled = false, className = '' }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group relative px-6 py-3.5 bg-emerald-400 text-neutral-950 font-bold font-display text-base rounded-lg
        hover:bg-emerald-300 active:translate-y-0.5 active:translate-x-0.5
        disabled:bg-neutral-700 disabled:text-neutral-500 disabled:cursor-not-allowed
        transition-all card-shadow disabled:shadow-none flex items-center justify-center gap-2 ${className}`}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, className = '' }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 border border-neutral-700 text-neutral-300 font-mono text-sm rounded-lg
        hover:border-emerald-400/50 hover:text-emerald-400 transition-colors flex items-center gap-2 ${className}`}
    >
      {children}
    </button>
  );
}

// ============================================================================
// PROJECT PICKER SHEET
// ============================================================================
function ProjectSheet({ user, currentId, onPick, onClose, onAddNew }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="w-full sm:max-w-md bg-neutral-900 border-t-2 sm:border-2 border-emerald-400/40 rounded-t-2xl sm:rounded-2xl p-5 max-h-[80vh] overflow-y-auto scrollbar-slim slide-up-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">Apply lesson to…</p>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-200">
            <X size={18} />
          </button>
        </div>

        <button
          onClick={() => onPick(null)}
          className={`w-full p-3 border rounded-lg text-left mb-2 flex items-center gap-3 transition-colors
            ${currentId === null ? 'border-emerald-400 bg-emerald-400/5' : 'border-neutral-800 hover:border-neutral-600'}`}
        >
          <Layers size={16} className="text-neutral-400" />
          <div className="flex-1">
            <div className="font-display text-base text-neutral-100">Generic exercise</div>
            <div className="font-mono text-xs text-neutral-500">Practice with a standard example</div>
          </div>
          {currentId === null && <Check className="text-emerald-400" size={16} />}
        </button>

        <div className="space-y-2 mt-3">
          {(user.projects || []).map((p) => (
            <button
              key={p.id}
              onClick={() => onPick(p.id)}
              className={`w-full p-3 border rounded-lg text-left flex items-start gap-3 transition-colors
                ${currentId === p.id ? 'border-emerald-400 bg-emerald-400/5' : 'border-neutral-800 hover:border-neutral-600'}`}
            >
              <Briefcase size={16} className="text-amber-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-display text-base text-neutral-100 truncate">{p.name}</div>
                <div className="font-mono text-xs text-neutral-500 line-clamp-2">{p.description}</div>
              </div>
              {currentId === p.id && <Check className="text-emerald-400 mt-1 shrink-0" size={16} />}
            </button>
          ))}
        </div>

        <button
          onClick={onAddNew}
          className="w-full mt-3 p-3 border-2 border-dashed border-neutral-700 hover:border-emerald-400/50
            rounded-lg flex items-center justify-center gap-2 font-mono text-sm text-neutral-400 hover:text-emerald-400 transition-colors"
        >
          <Plus size={14} /> Add a project
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// PROJECT FORM
// ============================================================================
function ProjectForm({ initial, onSave, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [description, setDescription] = useState(initial?.description || '');

  const canSave = name.trim().length > 0 && description.trim().length > 10;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" onClick={onCancel}>
      <div
        className="w-full sm:max-w-md bg-neutral-900 border-t-2 sm:border-2 border-emerald-400/40 rounded-t-2xl sm:rounded-2xl p-5 slide-up-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">
            {initial ? 'Edit project' : 'New project'}
          </p>
          <button onClick={onCancel} className="text-neutral-500 hover:text-neutral-200">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1.5">Project name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus={!initial}
              placeholder="e.g. Theodore's World"
              className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-700 rounded-lg font-display text-base
                text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-400 transition-colors"
            />
          </div>
          <div>
            <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1.5">
              What is it? (1-3 sentences)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A children's autism awareness brand with a website, characters, and merch. Need help building inventory tracking and content tools."
              rows={4}
              className="text-input w-full px-3 py-2.5 bg-neutral-950 border border-neutral-700 rounded-lg font-body text-sm
                text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-400 transition-colors resize-none"
            />
            <p className="font-mono text-xs text-neutral-600 mt-1">
              Be specific — the AI tutor will use this to build lessons that advance YOUR project.
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-neutral-700 text-neutral-300 font-mono text-sm rounded-lg"
          >
            Cancel
          </button>
          <PrimaryButton
            onClick={() => canSave && onSave({ name: name.trim(), description: description.trim() })}
            disabled={!canSave}
            className="flex-1"
          >
            {initial ? 'Save' : 'Add'} <Check size={16} />
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// WELCOME / ONBOARDING
// ============================================================================
function Welcome({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState(null);
  const [track, setTrack] = useState('python');
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  const finish = (skipProject = false) => {
    if (!name.trim() || !ageGroup) return;
    const projects = (!skipProject && projectName.trim() && projectDesc.trim().length > 10)
      ? [{ id: newId('proj'), name: projectName.trim(), description: projectDesc.trim(), createdAt: Date.now() }]
      : [];
    onComplete({
      name: name.trim(), ageGroup, track,
      xp: 0, streak: 1, lastActive: todayStr(),
      completedLessons: [], generatedLessons: [],
      dailyChallengeDate: null, dailyChallenge: null, dailyChallengeDone: false,
      projects,
      activeProjectId: projects[0]?.id || null,
      appliedLessons: {},
      customizedProblems: {},
    });
  };

  return (
    <div className="min-h-screen grid-bg flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md slide-up">
        {step === 0 && (
          <div className="text-center space-y-8">
            <Logo size="lg" />
            <div className="space-y-4">
              <h1 className="font-display text-3xl text-neutral-100 leading-tight">
                Learn to code.<br />
                <span className="text-emerald-400">Build real stuff.</span>
              </h1>
              <p className="font-body text-neutral-400 text-base leading-relaxed">
                No boring textbook exercises. Every lesson you do here
                actually builds something <span className="text-neutral-200 font-medium">you care about.</span>
                Your AI tutor explains things your way — not a teacher's way.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2">
                {[
                  { emoji: '🤖', label: 'AI Tutor' },
                  { emoji: '🚀', label: 'Real Projects' },
                  { emoji: '🎯', label: '5 Tracks' },
                ].map(({ emoji, label }) => (
                  <div key={label} className="bg-neutral-900 border border-neutral-800 rounded-xl p-3">
                    <div className="text-2xl mb-1">{emoji}</div>
                    <div className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">{label}</div>
                  </div>
                ))}
              </div>
            </div>
            <PrimaryButton onClick={() => setStep(1)} className="w-full">
              Let's go <ArrowRight size={18} />
            </PrimaryButton>
            <p className="font-mono text-xs text-neutral-500 blink-cursor">forge://ready</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <button onClick={() => setStep(0)} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
              <ChevronLeft size={16} /> back
            </button>
            <div>
              <p className="font-mono text-xs text-emerald-400 mb-2">[ STEP 1 / 4 ]</p>
              <h2 className="font-display text-2xl text-neutral-100 mb-1">What should we call you?</h2>
              <p className="font-body text-neutral-400 text-sm">First name only.</p>
            </div>
            <input
              type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus
              placeholder="Your name"
              className="w-full px-4 py-4 bg-neutral-900 border border-neutral-700 rounded-lg font-display text-xl
                text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-400 transition-colors"
            />
            <PrimaryButton onClick={() => name.trim() && setStep(2)} disabled={!name.trim()} className="w-full">
              Continue <ArrowRight size={18} />
            </PrimaryButton>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <button onClick={() => setStep(1)} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
              <ChevronLeft size={16} /> back
            </button>
            <div>
              <p className="font-mono text-xs text-emerald-400 mb-2">[ STEP 2 / 4 ]</p>
              <h2 className="font-display text-2xl text-neutral-100 mb-1">How old are you?</h2>
              <p className="font-body text-neutral-400 text-sm">Your AI tutor talks differently to a 10-year-old vs a 30-year-old. Pick the right one.</p>
            </div>
            <div className="space-y-3">
              {AGE_GROUPS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setAgeGroup(g.id)}
                  className={`w-full p-4 border-2 rounded-lg text-left transition-all flex items-center justify-between
                    ${ageGroup === g.id ? 'border-emerald-400 bg-emerald-400/5 card-shadow' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-600'}`}
                >
                  <div>
                    <div className="font-display text-xl text-neutral-100">{g.label}</div>
                    <div className="font-mono text-xs text-neutral-500 uppercase tracking-wider mt-0.5">{g.sublabel}</div>
                  </div>
                  {ageGroup === g.id && <Check className="text-emerald-400" size={20} />}
                </button>
              ))}
            </div>
            <PrimaryButton onClick={() => ageGroup && setStep(3)} disabled={!ageGroup} className="w-full">
              Continue <ArrowRight size={18} />
            </PrimaryButton>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <button onClick={() => setStep(2)} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
              <ChevronLeft size={16} /> back
            </button>
            <div>
              <p className="font-mono text-xs text-emerald-400 mb-2">[ STEP 3 / 4 ]</p>
              <h2 className="font-display text-2xl text-neutral-100 mb-1">Pick your path.</h2>
              <p className="font-body text-neutral-400 text-sm">Start with Python. More tracks are in development.</p>
            </div>
            <div className="space-y-3">
              {TRACKS.map((t) => {
                const Icon = t.icon;
                const selected = track === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => t.available && setTrack(t.id)}
                    disabled={!t.available}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-all
                      ${selected ? 'border-emerald-400 bg-emerald-400/5 card-shadow' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-600'}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded ${selected ? 'bg-emerald-400 text-neutral-950' : 'bg-neutral-800 text-neutral-400'}`}>
                        <Icon size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="font-display text-lg text-neutral-100">{t.name}</div>
                        <div className="font-body text-xs text-neutral-500 mt-0.5">{t.tag}</div>
                      </div>
                      {selected && <Check className="text-emerald-400 mt-1 shrink-0" size={18} />}
                    </div>
                  </button>
                );
              })}
            </div>
            <PrimaryButton onClick={() => setStep(4)} className="w-full">
              Continue <ArrowRight size={18} />
            </PrimaryButton>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <button onClick={() => setStep(3)} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
              <ChevronLeft size={16} /> back
            </button>
            <div>
              <p className="font-mono text-xs text-emerald-400 mb-2">[ STEP 4 / 4 ]</p>
              <h2 className="font-display text-2xl text-neutral-100 mb-1">Got a real project?</h2>
              <p className="font-body text-neutral-400 text-sm leading-relaxed">
                The big idea: every lesson advances something <span className="text-emerald-400">real</span> you're building.
                Add it now, or skip and add later.
              </p>
            </div>

            <div className="space-y-3">
              <input
                type="text" value={projectName} onChange={(e) => setProjectName(e.target.value)}
                placeholder="Project name (e.g. My online store)"
                className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-lg font-display text-base
                  text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-400 transition-colors"
              />
              <textarea
                value={projectDesc} onChange={(e) => setProjectDesc(e.target.value)}
                placeholder="What is it? Who's it for? What do you want it to do? (1-3 sentences)"
                rows={4}
                className="text-input w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-lg font-body text-sm
                  text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-emerald-400 transition-colors resize-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => finish(true)}
                className="flex-1 px-4 py-3 border border-neutral-700 text-neutral-300 font-mono text-sm rounded-lg hover:border-neutral-500 transition-colors"
              >
                Skip for now
              </button>
              <PrimaryButton
                onClick={() => finish(false)}
                disabled={!projectName.trim() || projectDesc.trim().length < 10}
                className="flex-1"
              >
                Forge ahead <Hammer size={16} />
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// CHEAT SHEET PANEL
// ============================================================================
function CheatSheet({ track, onClose }) {
  const items = CHEAT_SHEETS[track] || CHEAT_SHEETS.python;
  const trackName = TRACKS.find(t => t.id === track)?.name || 'Reference';
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="w-full max-w-md bg-neutral-950 border-t border-neutral-700 rounded-t-2xl p-5 slide-up-sheet max-h-[70vh] overflow-y-auto scrollbar-slim"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">Quick Reference</p>
            <p className="font-display text-lg text-neutral-100">{trackName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-neutral-500 hover:text-neutral-200"><X size={18} /></button>
        </div>
        <div className="space-y-1.5">
          {items.map((item, i) => (
            <div key={i} className="flex items-start gap-3 p-2.5 bg-neutral-900 rounded-lg">
              <code className="font-mono text-xs text-emerald-400 shrink-0 mt-0.5 min-w-[140px]">{item.label}</code>
              <span className="font-body text-xs text-neutral-400 leading-relaxed">{item.desc}</span>
            </div>
          ))}
        </div>
        <p className="font-mono text-xs text-neutral-600 text-center mt-4">Tap anywhere outside to close</p>
      </div>
    </div>
  );
}

// ============================================================================
// TRACK SWITCHER
// ============================================================================
function TrackSwitcher({ user, onSwitch, onClose }) {
  const [selected, setSelected] = useState(user.track);

  const handleConfirm = () => {
    if (selected === user.track) { onClose(); return; }
    onSwitch(selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5" onClick={onClose}>
      <div className="w-full max-w-sm bg-neutral-900 border border-neutral-700 rounded-2xl p-6 slide-up"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-1">
          <p className="font-display text-lg text-neutral-100">Switch Track</p>
          <button onClick={onClose}><X size={18} className="text-neutral-500" /></button>
        </div>
        <p className="font-mono text-xs text-neutral-500 mb-4">Your progress on each track is saved separately.</p>
        <div className="space-y-2 mb-5">
          {TRACKS.map(t => {
            const lessons = getLessonsForTrack(t.id);
            const done = (user.trackProgress?.[t.id]?.completedLessons || (t.id === user.track ? user.completedLessons : [])).length;
            const isCurrent = t.id === user.track;
            const isSelected = t.id === selected;
            return (
              <button key={t.id} onClick={() => setSelected(t.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors
                  ${isSelected ? 'border-emerald-400 bg-emerald-400/5' : 'border-neutral-800 hover:border-neutral-600'}`}>
                <t.icon size={16} className={isSelected ? 'text-emerald-400' : 'text-neutral-400'} />
                <div className="flex-1 min-w-0">
                  <p className={`font-display text-sm ${isSelected ? 'text-emerald-400' : 'text-neutral-100'}`}>{t.name}</p>
                  <p className="font-mono text-[10px] text-neutral-500">{done}/{lessons.length} lessons{isCurrent ? ' · current' : ''}</p>
                </div>
                {isSelected && <Check size={16} className="text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
        <PrimaryButton onClick={handleConfirm} className="w-full">
          {selected === user.track ? 'Stay on this track' : `Switch to ${TRACKS.find(t=>t.id===selected)?.name}`}
        </PrimaryButton>
      </div>
    </div>
  );
}

// ============================================================================
// DASHBOARD
// ============================================================================
function Dashboard({ user, onStartLesson, onOpenLibrary, onOpenProfile, onOpenChallenge, onOpenProjects, onPickProject, onOpenLeaderboard, onSwitchTrack }) {
  const allLessons = [...getLessonsForTrack(user.track), ...(user.generatedLessons || [])];
  const nextLessonIdx = user.completedLessons.length;
  const nextLesson = allLessons[nextLessonIdx] || null;
  const lvl = computeLevel(user.xp);
  const lvlXP = xpInCurrentLevel(user.xp);
  const isToday = user.dailyChallengeDate === todayStr();
  const challengeReady = isToday && user.dailyChallenge;
  const challengeDone = isToday && user.dailyChallengeDone;
  const activeProject = (user.projects || []).find((p) => p.id === user.activeProjectId);
  const [trackSwitcherOpen, setTrackSwitcherOpen] = useState(false);
  const currentTrack = TRACKS.find(t => t.id === user.track);

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <header className="flex items-center justify-between">
          <Logo size="sm" />
          <button onClick={onOpenProfile} className="p-2 border border-neutral-700 rounded-lg hover:border-emerald-400/50 transition-colors">
            <Settings size={16} className="text-neutral-400" />
          </button>
        </header>

        <div>
          <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider mb-1">Welcome back</p>
          <h1 className="font-display text-3xl text-neutral-100">
            {user.name}<span className="text-emerald-400">.</span>
          </h1>
        </div>

        <button
          onClick={onPickProject}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-lg
            hover:border-amber-400/40 transition-colors"
        >
          <Briefcase size={14} className="text-amber-400 shrink-0" />
          <div className="flex-1 text-left min-w-0">
            <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider leading-none">Lessons applied to</p>
            <p className="font-display text-sm text-neutral-100 truncate mt-0.5">
              {activeProject ? activeProject.name : 'Generic exercises (no project)'}
            </p>
          </div>
          <MoreHorizontal size={14} className="text-neutral-500 shrink-0" />
        </button>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 card-shadow">
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Level</p>
              <p className="font-display text-5xl font-bold text-emerald-400 leading-none">{lvl}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Total XP</p>
              <p className="font-display text-2xl text-neutral-100">{user.xp}</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-neutral-500">Next level</span>
              <span className="text-emerald-400">{lvlXP} / {xpNeededPerLevel}</span>
            </div>
            <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${(lvlXP / xpNeededPerLevel) * 100}%` }}
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <StatPill icon={Flame} label="Streak" value={user.streak} color="amber" />
            <StatPill icon={Trophy} label="Done" value={user.completedLessons.length} color="lime" />
          </div>
        </div>

        {nextLesson ? (
          <button
            onClick={() => onStartLesson(nextLesson, false)}
            className="w-full text-left bg-emerald-400 text-neutral-950 rounded-xl p-5 card-shadow group hover:bg-emerald-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xs uppercase tracking-wider opacity-70">Next lesson</p>
                <p className="font-display text-2xl font-bold mt-1 truncate">{nextLesson.title}</p>
                <p className="font-mono text-xs mt-2 opacity-70">+50 XP {activeProject ? `· advances ${activeProject.name}` : ''}</p>
              </div>
              <div className="p-3 bg-neutral-950 text-emerald-400 rounded-lg group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                <ArrowRight size={20} />
              </div>
            </div>
          </button>
        ) : (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">All caught up</p>
            <p className="font-display text-lg text-neutral-100 mt-1">More lessons being forged…</p>
          </div>
        )}

        <button
          onClick={onOpenChallenge}
          className="w-full text-left bg-neutral-900 border-2 border-amber-400/30 rounded-xl p-5 card-shadow-amber hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="p-2 bg-amber-400/10 text-amber-400 rounded-lg shrink-0">
                <Target size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs text-amber-400 uppercase tracking-wider">Daily Challenge</p>
                <p className="font-display text-lg text-neutral-100 mt-0.5 truncate">
                  {challengeDone ? 'Done. Come back tomorrow.' : challengeReady ? user.dailyChallenge.title : 'Tap to generate'}
                </p>
                <p className="font-mono text-xs text-neutral-500 mt-1">
                  {challengeDone ? '+75 XP earned' : '+75 XP'}
                </p>
              </div>
            </div>
            {challengeDone ? <Check className="text-emerald-400 mt-1 shrink-0" size={20} /> : <ArrowRight className="text-amber-400 mt-1 shrink-0" size={20} />}
          </div>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={onOpenLibrary} className="p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center gap-2 hover:border-neutral-600 transition-colors">
            <BookOpen size={16} className="text-neutral-400" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-display text-sm text-neutral-100">Library</div>
              <div className="font-mono text-[10px] text-neutral-500">{allLessons.length} lessons</div>
            </div>
          </button>
          <button onClick={onOpenProjects} className="p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center gap-2 hover:border-neutral-600 transition-colors">
            <FolderOpen size={16} className="text-amber-400" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-display text-sm text-neutral-100">Projects</div>
              <div className="font-mono text-[10px] text-neutral-500">{(user.projects || []).length} active</div>
            </div>
          </button>
          <button onClick={onOpenLeaderboard} className="p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center gap-2 hover:border-neutral-600 transition-colors">
            <Medal size={16} className="text-amber-400" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-display text-sm text-neutral-100">Leaderboard</div>
              <div className="font-mono text-[10px] text-neutral-500">Your stats</div>
            </div>
          </button>
          <button onClick={onOpenProfile} className="p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl flex items-center gap-2 hover:border-neutral-600 transition-colors">
            <Settings size={16} className="text-neutral-400" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-display text-sm text-neutral-100">Profile</div>
              <div className="font-mono text-[10px] text-neutral-500">Level {computeLevel(user.xp)}</div>
            </div>
          </button>
        </div>

        <button onClick={() => setTrackSwitcherOpen(true)}
          className="w-full flex items-center gap-3 p-3 bg-neutral-900/50 border border-neutral-800 rounded-xl hover:border-emerald-400/30 transition-colors">
          <Shuffle size={14} className="text-emerald-400 shrink-0" />
          <div className="flex-1 text-left min-w-0">
            <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider leading-none">Current Track</p>
            <p className="font-display text-sm text-neutral-100 truncate mt-0.5">{currentTrack?.name}</p>
          </div>
          <span className="font-mono text-[10px] text-emerald-400 uppercase shrink-0">switch</span>
        </button>
      </div>
      {trackSwitcherOpen && (
        <TrackSwitcher user={user} onSwitch={onSwitchTrack} onClose={() => setTrackSwitcherOpen(false)} />
      )}
    </div>
  );
}

// ============================================================================
// VOICE TUTOR — floating mic button, speak a question, Claude answers aloud
// ============================================================================
function VoiceTutor({ user, currentLesson }) {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const recognitionRef = useRef(null);

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setResponse("Voice isn't supported in this browser. Try Chrome or Edge."); setOpen(true); return; }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = async (e) => {
      const q = e.results[0][0].transcript;
      setTranscript(q);
      setListening(false);
      setLoading(true);
      try {
        const context = currentLesson ? `The student is on lesson: "${currentLesson.title}" — ${currentLesson.concept} ` : '';
        const answer = await callClaude(`${context}Student question: "${q}"\n\nAnswer in 2-3 simple, encouraging sentences as a friendly tutor. Age group: ${user?.ageGroup || 'teen'}.`);
        setResponse(answer);
        speak(answer);
      } catch { setResponse("Couldn't reach the AI tutor right now. Try again!"); }
      finally { setLoading(false); }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
    setOpen(true);
    setTranscript('');
    setResponse('');
  };

  const stop = () => { recognitionRef.current?.stop(); window.speechSynthesis.cancel(); setListening(false); setSpeaking(false); };

  return (
    <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-72 bg-neutral-900 border border-neutral-700 rounded-2xl p-4 shadow-2xl slide-up">
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider">AI Voice Tutor</p>
            <button onClick={() => { stop(); setOpen(false); }} className="text-neutral-500 hover:text-neutral-200"><X size={14} /></button>
          </div>
          {listening && <p className="font-body text-sm text-neutral-300 animate-pulse">Listening… ask your question</p>}
          {transcript && !listening && <p className="font-mono text-xs text-neutral-500 mb-2">You: "{transcript}"</p>}
          {loading && <div className="flex items-center gap-2 text-neutral-400"><Loader2 size={14} className="animate-spin" /><span className="font-body text-sm">Thinking…</span></div>}
          {response && !loading && (
            <div className="space-y-2">
              <p className="font-body text-sm text-neutral-200 leading-relaxed">{response}</p>
              <button onClick={() => speak(response)} className="flex items-center gap-1 text-xs font-mono text-emerald-400 hover:text-emerald-300">
                <Volume2 size={12} /> Read again
              </button>
            </div>
          )}
          {!listening && !loading && (
            <button onClick={startListening} className="mt-3 w-full py-2 bg-emerald-400/10 border border-emerald-400/30 rounded-lg font-mono text-xs text-emerald-400 hover:bg-emerald-400/20 transition-colors flex items-center justify-center gap-2">
              <Mic size={14} /> Ask another question
            </button>
          )}
        </div>
      )}
      <button
        onClick={listening ? stop : startListening}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all border-2
          ${listening ? 'bg-red-500 border-red-400 animate-pulse' : speaking ? 'bg-emerald-400 border-emerald-300' : 'bg-neutral-900 border-neutral-700 hover:border-emerald-400'}`}
        title="Ask the AI tutor a question"
      >
        {listening ? <MicOff size={22} className="text-white" /> : <Mic size={22} className={speaking ? 'text-neutral-950' : 'text-emerald-400'} />}
      </button>
    </div>
  );
}

// ============================================================================
// CERTIFICATE MODAL
// ============================================================================
function CertificateModal({ user, trackName, onClose }) {
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const handleDownload = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>FORGE Certificate</title>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: #07090d; display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: 'Plus Jakarta Sans', sans-serif; }
      .cert { width: 640px; padding: 60px; border: 2px solid #34d399; border-radius: 24px; background: #0f1117; text-align: center; }
      .trophy { font-size: 64px; margin-bottom: 20px; }
      .label { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #34d399; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 8px; }
      .name { font-family: 'Bricolage Grotesque', sans-serif; font-size: 48px; color: #f4f4f5; letter-spacing: -0.02em; margin-bottom: 4px; }
      .completed { color: #71717a; font-size: 14px; margin-bottom: 28px; }
      .track-box { background: rgba(52,211,153,0.08); border: 1px solid rgba(52,211,153,0.3); border-radius: 12px; padding: 20px 32px; margin-bottom: 28px; display: inline-block; }
      .track { font-family: 'Bricolage Grotesque', sans-serif; font-size: 28px; color: #34d399; margin-bottom: 4px; }
      .meta { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #52525b; }
      .stars { color: #fbbf24; font-size: 24px; letter-spacing: 4px; margin-bottom: 16px; }
      .footer { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #52525b; }
    </style></head><body>
    <div class="cert">
      <div class="trophy">🏆</div>
      <div class="label">Certificate of Completion</div>
      <div class="name">${user.name}</div>
      <div class="completed">has successfully completed</div>
      <div class="track-box">
        <div class="track">${trackName}</div>
        <div class="meta">FORGE AI · ${dateStr}</div>
      </div>
      <div class="stars">★★★★★</div>
      <div class="footer">This certificate was earned through FORGE — AI-powered coding education</div>
    </div>
    <script>window.onload = () => { window.print(); }<\/script>
    </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  };

  const handleShare = async () => {
    const text = `🏆 I just completed the ${trackName} track on FORGE! \n\nBuilt real code from scratch. Time to keep forging. ⚡\n\n#FORGE #LearnToCode #Coding`;
    if (navigator.share) {
      try { await navigator.share({ title: 'FORGE Certificate', text }); } catch {}
    } else {
      try { await navigator.clipboard.writeText(text); alert('Copied to clipboard! Paste it anywhere.'); } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5" onClick={onClose}>
      <div className="w-full max-w-sm bg-neutral-900 border-2 border-emerald-400/50 rounded-2xl p-8 text-center slide-up shadow-2xl"
        onClick={e => e.stopPropagation()}>
        <div className="text-5xl mb-4">🏆</div>
        <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider mb-2">Track Complete</p>
        <h2 className="font-display text-3xl text-neutral-100 mb-1">{user.name}</h2>
        <p className="font-body text-neutral-400 text-sm mb-6">has completed</p>
        <div className="bg-emerald-400/10 border border-emerald-400/30 rounded-xl py-4 px-6 mb-6">
          <p className="font-display text-xl text-emerald-400 font-bold">{trackName}</p>
          <p className="font-mono text-xs text-neutral-500 mt-1">FORGE · {dateStr}</p>
        </div>
        <div className="flex justify-center gap-1 mb-6">
          {[...Array(5)].map((_, i) => <Star key={i} size={20} className="text-amber-400 fill-amber-400" />)}
        </div>
        <div className="flex gap-2 mb-4">
          <button onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-400/10 border border-emerald-400/30 rounded-xl font-mono text-xs text-emerald-400 hover:bg-emerald-400/20 transition-colors">
            <Download size={14} /> Save / Print
          </button>
          <button onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-neutral-800 border border-neutral-700 rounded-xl font-mono text-xs text-neutral-300 hover:border-neutral-500 transition-colors">
            <Share2 size={14} /> Share
          </button>
        </div>
        <PrimaryButton onClick={onClose} className="w-full">Keep forging <ArrowRight size={16} /></PrimaryButton>
      </div>
    </div>
  );
}

// ============================================================================
// LEADERBOARD VIEW
// ============================================================================
function LeaderboardView({ user, onBack }) {
  const lvl = computeLevel(user.xp);
  const tracks = TRACKS.map(t => {
    const lessons = getLessonsForTrack(t.id);
    const completed = (user.completedLessons || []).filter(id => lessons.some(l => l.id === id)).length;
    return { ...t, completed, total: lessons.length, pct: Math.round((completed / lessons.length) * 100) };
  });

  const stats = [
    { label: 'Total XP', value: user.xp, icon: Zap, color: 'text-emerald-400' },
    { label: 'Level', value: lvl, icon: Trophy, color: 'text-amber-400' },
    { label: 'Day Streak', value: user.streak, icon: Flame, color: 'text-orange-400' },
    { label: 'Lessons Done', value: (user.completedLessons || []).length, icon: Check, color: 'text-emerald-400' },
  ];

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <button onClick={onBack} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
          <ChevronLeft size={16} /> dashboard
        </button>
        <div>
          <p className="font-mono text-xs text-amber-400 uppercase tracking-wider mb-1">Your Stats</p>
          <h1 className="font-display text-3xl text-neutral-100">Leaderboard</h1>
          <p className="font-body text-neutral-400 text-sm mt-1">Class leaderboard unlocks with Teacher Accounts — coming soon.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex items-center gap-3">
              <s.icon size={20} className={s.color} />
              <div>
                <p className="font-display text-2xl text-neutral-100 font-bold">{s.value}</p>
                <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider mb-3">Track Progress</p>
          <div className="space-y-3">
            {tracks.map(t => {
              const Icon = t.icon;
              return (
                <div key={t.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-neutral-800 rounded-lg"><Icon size={16} className="text-neutral-400" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm text-neutral-100">{t.name}</p>
                      <p className="font-mono text-xs text-neutral-500">{t.completed} / {t.total} lessons</p>
                    </div>
                    <p className="font-display text-lg font-bold text-emerald-400">{t.pct}%</p>
                  </div>
                  <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-300 rounded-full transition-all duration-700"
                      style={{ width: `${t.pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-4 text-center">
          <Medal size={28} className="text-amber-400 mx-auto mb-2" />
          <p className="font-display text-base text-neutral-100">Class Leaderboard</p>
          <p className="font-mono text-xs text-neutral-500 mt-1">Compete with your classmates. Coming when Teacher Accounts launch.</p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ANALOGIES — real world explanations for every lesson
// ============================================================================
function getAnalogy(lessonId) {
  const analogies = {
    'py-01': "Imagine you're texting a friend. print() is like hitting send — whatever you put in quotes is the message that shows up on screen. That's it.",
    'py-02': "A variable is like a labeled box. You write 'name' on the outside, and put 'Anthony' inside. Anytime you need that name, just look in the box.",
    'py-03': "Python math works exactly like a calculator — you just type the equation and it gives you the answer. The only weird one is / which is division.",
    'py-04': "Think of strings like a necklace — each letter is a bead. You can join two necklaces together with +. An f-string is like leaving a blank bead and filling it in with a variable.",
    'py-05': "input() is like asking someone a question and waiting for them to text back. Whatever they type back is stored in a variable.",
    'py-06': "An if statement is like a bouncer at a club. The bouncer checks: 'Are you over 21?' If yes, you get in. If not, you don't. Code only runs if the condition is true.",
    'py-07': "elif is the bouncer checking a second rule after the first fails. 'Not over 21? Okay, are you on the VIP list?' else is the final answer when nothing else matched.",
    'py-08': "A loop is like pressing repeat on a playlist. Instead of writing print() 10 times, you tell Python 'do this 10 times' and it handles the rest.",
    'ai-01': "A regular program is like a cookbook — it only does what the recipe says. AI is more like a chef who's eaten at 10,000 restaurants and just knows what tastes good, without needing a written recipe.",
    'ai-02': "Training data is like studying for a test using old exams. The more practice exams you do, the better you get. If the practice exams were wrong, you'll study the wrong answers.",
    'ai-03': "Prompting AI is like ordering food. 'Give me food' gets you something random. 'I'd like a medium rare steak, no onions, with fries' gets exactly what you want.",
    'ai-04': "Imagine if every time you applied for a job, the computer rejected everyone with a non-English name because that's what the training data showed. That's AI bias — it mirrors the unfairness in the data it learned from.",
    'ai-05': "A simple chatbot is like a phone tree: 'Press 1 for billing, press 2 for support.' ChatGPT is like an employee who actually read every book ever written and can hold a real conversation.",
    'ai-06': "Netflix doesn't randomly show you movies. It secretly tracks everything you watch, skip, and finish — then finds people who watch similar stuff and shows you what they liked. That's AI in disguise.",
    'web-01': "HTML is the skeleton of a webpage. CSS is the skin and clothes. JavaScript is the muscles that make it move. Without HTML, there's nothing there at all.",
    'web-02': "An h1 heading is like the title on a book cover. h2 is like a chapter title. Paragraphs are the actual story. Google uses these to figure out what your page is about.",
    'web-03': "An anchor tag is a portal — click it and you teleport somewhere else on the internet. The href is the address. Without links, the web would be thousands of islands with no bridges.",
    'web-04': "CSS is like an interior designer. HTML built the rooms. CSS chooses the paint color, furniture style, and lighting. Same rooms, completely different feel.",
    'web-05': "A class is like a uniform. Every student wearing the same uniform gets the same CSS rules. An ID is like a name tag — only one person has it, so you can style them uniquely.",
    'web-06': "HTML and CSS are like a painting — static, doesn't move. JavaScript is like giving that painting a motor. Suddenly the door opens when you click it, the lights turn on, things happen.",
    'data-01': "Data is like a spreadsheet you can talk to. Every cell is a variable, every column is a list, every row is a record. Python lets you ask that spreadsheet questions.",
    'data-02': "A list is like a locker row at school. Locker #0 is first, #1 is second (yes, starts at zero). You can look inside any locker instantly just by knowing the number.",
    'data-03': "Looping through data is like a teacher grading every paper in a stack — one by one, applying the same rule to each. Without loops, you'd need to write code for every single item.",
    'data-04': "The average is like splitting a pizza evenly. Add up all the slices, divide by the number of people — everyone gets the same amount. That's all average means.",
    'data-05': "Min and max are like checking the scoreboard for the highest and lowest scores. The range tells you how spread out the scores are — a range of 5 means everyone played similarly. A range of 90 means wild swings.",
    'data-06': "Sorting is like organizing your playlist from longest song to shortest. Or alphabetically. Python can sort any list in one line — something that would take you hours to do by hand with 10,000 rows.",
    'rob-01': "A robot is basically a very obedient worker who can only follow exact instructions. The sensor is its eye, the code is its brain, the motor is its arm. It can't guess — you have to tell it exactly what to do.",
    'rob-02': "Reading sensors in a loop is like a security guard doing rounds every 10 minutes. Not constantly watching, but checking regularly so nothing sneaks past.",
    'rob-03': "Functions are like moves you teach a robot. 'turn_left' is one move. 'stop' is another. Once you define the move, you can trigger it anytime without re-explaining it.",
    'rob-04': "Robot state is like a player profile in a video game. Health = 80. Gold = 250. Level = 5. The game keeps updating these numbers so it always knows what's going on.",
    'rob-05': "A decision tree is like a robot playing 20 questions with itself. 'Is the battery low? No. Is there an obstacle? Yes. How close? Under 30cm. Okay — reroute.' Every branch narrows down the decision.",
    'rob-06': "A full robot program is like a recipe combined with a live cooking show. The functions are the techniques (chop, stir, heat). The event loop is running the show — checking what step you're on and doing the next thing.",
    'web-07': "A form is like a paper form you fill out at the doctor's office. The input boxes are the blank fields. When you hit submit, the data goes somewhere. JavaScript is the person reading the form.",
    'web-08': "Events are like a motion sensor light. The light doesn't know you're coming — it just waits. The moment it detects movement (the event), it fires. addEventListener is how you install the motion sensor.",
    'web-cap': "A portfolio is your digital handshake. Before you meet anyone in tech, they'll Google you. A page with your name, what you know, and how to reach you says 'I'm serious' before you say a word.",
    'data-07': "A dictionary is like a contact list. You don't look up a friend by their position number — you search by name. Python dictionaries work the same way: name goes in, data comes out.",
    'data-08': "Filtering is like a spam filter for your email. It reads every message, checks the rules, and keeps only what matters. List comprehensions do the same thing for data — in one clean line.",
    'data-cap': "A report card system is what schools use to process hundreds of students' grades. You're building the exact same logic — loop through students, calculate averages, assign grades, find the top performer.",
    'rob-07': "A robot's log is its black box — like a plane's flight recorder. After a crash, engineers read the log to understand exactly what happened, step by step. Good logs save missions.",
    'rob-cap': "An autonomous robot is the holy grail of robotics. It doesn't need you to tell it what to do every second — it reads the world, decides on its own, and acts. You've built all the pieces. Now put them together.",
  };
  return analogies[lessonId] || "This concept is like learning a new language — at first it looks strange, but after you use it a few times it clicks completely. Trust the process.";
}

// ============================================================================
// LESSON VIEW
// ============================================================================
function LessonView({ lesson, user, onComplete, onBack, isChallenge = false, onUpdateActiveProject, onSaveCustomization }) {
  const allLessons = getLessonsForTrack(user.track);
  const lessonIndex = allLessons.findIndex(l => l.id === lesson.id);
  const lessonNumber = lessonIndex + 1;
  const totalLessons = allLessons.length;
  const progressPct = Math.round((lessonNumber / totalLessons) * 100);

  const lang = getLanguageForTrack(user.track);
  const codePlaceholder = user.track === 'web' ? '<!-- write your HTML/CSS/JS here -->' : `# write your ${lang} code here`;
  const draftKey = `forge-draft-${lesson.id}`;
  const [code, setCode] = useState(() => {
    try { return localStorage.getItem(draftKey) || ''; } catch { return ''; }
  });
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [learnMode, setLearnMode] = useState('read');
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [walkthrough, setWalkthrough] = useState(null);
  const [walkthroughLoading, setWalkthroughLoading] = useState(false);
  const [quizState, setQuizState] = useState(null); // {question, options, correct, explanation, selected}
  const [quizLoading, setQuizLoading] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState(isChallenge ? null : user.activeProjectId);
  const [customizedProblem, setCustomizedProblem] = useState(null);
  const [customizing, setCustomizing] = useState(false);
  const [projectSheetOpen, setProjectSheetOpen] = useState(false);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [hintStep, setHintStep] = useState(0); // 0=none, 1/2/3=hints shown
  const [hints, setHints] = useState([]);
  const [hintsLoading, setHintsLoading] = useState(false);

  const selectedProject = (user.projects || []).find((p) => p.id === selectedProjectId);

  useEffect(() => {
    if (isChallenge) return;
    if (!selectedProject) { setCustomizedProblem(null); return; }
    const cacheKey = `${lesson.id}-${selectedProjectId}`;
    const cached = user.customizedProblems?.[cacheKey];
    if (cached) { setCustomizedProblem(cached); setCustomizing(false); return; }
    let active = true;
    setCustomizing(true);
    setError(null);
    customizeProblemForProject(lesson, selectedProject, user.ageGroup)
      .then((res) => { if (active) { setCustomizedProblem(res); setCustomizing(false); if (onSaveCustomization) onSaveCustomization(cacheKey, res); } })
      .catch(() => { if (active) { setCustomizing(false); setCustomizedProblem(null); } });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, lesson.id]);

  const effectiveProblem = customizedProblem?.problem || lesson.problem;
  const effectiveBehavior = customizedProblem?.expectedBehavior || lesson.expectedBehavior;
  const effectiveLesson = { ...lesson, problem: effectiveProblem, expectedBehavior: effectiveBehavior };

  const runCode = async () => {
    if (!code.trim()) return;
    setRunning(true); setOutput(null);
    try {
      const res = await fetch('/api/run-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, track: user.track }),
      });
      const data = await res.json();
      setOutput(data);
    } catch { setOutput({ output: '', error: 'Runner offline. Check your connection.' }); }
    finally { setRunning(false); }
  };

  const submit = async () => {
    if (!code.trim()) return;
    setGrading(true); setError(null);
    try {
      const res = await gradeCode(effectiveLesson, code, user.ageGroup, selectedProject || null, user.track);
      setResult(res);
      if (!res.correct) setFailCount(f => f + 1);
    } catch (e) {
      setError("Tutor's offline. Try again in a moment.");
    } finally { setGrading(false); }
  };

  const loadWalkthrough = async () => {
    setWalkthroughLoading(true);
    try {
      const w = await generateWalkthrough(effectiveLesson, code, user.ageGroup);
      setWalkthrough(w);
    } catch { setWalkthrough("Break it down: 1) Read the problem again. 2) Write one line. 3) Run it and see what happens."); }
    finally { setWalkthroughLoading(false); }
  };

  const loadQuiz = async () => {
    if (quizState) return;
    setQuizLoading(true);
    try {
      const raw = await generateQuizQuestion(lesson, user.ageGroup);
      const q = typeof raw === 'string' ? JSON.parse(raw) : raw;
      setQuizState({ ...q, selected: null });
    } catch { setQuizState({ question: 'What does the concept in this lesson do?', options: ['Displays output', 'Stores data', 'Controls flow', 'All of the above'], correct: 3, explanation: 'Great concepts often serve multiple purposes!', selected: null }); }
    finally { setQuizLoading(false); }
  };

  const loadHints = async () => {
    if (hints.length > 0) { setHintStep(s => Math.min(s + 1, hints.length)); return; }
    setHintsLoading(true);
    try {
      const prompt = `Generate exactly 3 progressive hints for this coding problem. Each hint should be slightly more specific than the last. Do NOT give the answer.
Problem: ${effectiveProblem}
Expected: ${effectiveBehavior}
Return as JSON array: ["hint1", "hint2", "hint3"]`;
      const res = await fetch('/api/claude', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
      const data = await res.json();
      const text = data.result || '';
      const match = text.match(/\[[\s\S]*\]/);
      const parsed = match ? JSON.parse(match[0]) : ['Read the problem again carefully.', 'Start by writing just one line of code.', 'Check the expected behavior — what exactly must the code produce?'];
      setHints(parsed);
      setHintStep(1);
    } catch {
      setHints(['Read the problem again carefully.', 'Start by writing just one line of code.', 'Check the expected behavior — what exactly must the code produce?']);
      setHintStep(1);
    } finally { setHintsLoading(false); }
  };

  const shareLesson = async () => {
    const text = `⚡ Just completed "${lesson.title}" on FORGE!\n\nBuilding real code one lesson at a time. #FORGE #LearnToCode`;
    if (navigator.share) {
      try { await navigator.share({ title: 'FORGE', text }); } catch {}
    } else {
      try { await navigator.clipboard.writeText(text); } catch {}
    }
  };

  const finish = () => {
    try { localStorage.removeItem(draftKey); } catch {}
    onComplete(isChallenge ? 75 : 50, selectedProjectId);
  };
  const tryAgain = () => { setResult(null); setError(null); setOutput(null); setWalkthrough(null); setHintStep(0); };

  const renderConcept = (text) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((p, i) =>
      p.startsWith('`') && p.endsWith('`')
        ? <code key={i} className="font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded text-sm">{p.slice(1, -1)}</code>
        : <span key={i}>{p}</span>
    );
  };

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
            <ChevronLeft size={16} /> dashboard
          </button>
          <button onClick={() => setCheatSheetOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg hover:border-emerald-400/40 transition-colors">
            <BookOpen size={13} className="text-emerald-400" />
            <span className="font-mono text-xs text-neutral-400">Cheat Sheet</span>
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="font-mono text-xs text-amber-400 uppercase tracking-wider">
              {isChallenge ? '◆ Daily Challenge' : `Lesson ${lessonNumber} of ${totalLessons}`}
            </p>
            {!isChallenge && <span className="font-mono text-xs text-neutral-500">{progressPct}%</span>}
          </div>
          {!isChallenge && (
            <div className="w-full h-1 bg-neutral-800 rounded-full mb-2">
              <div className="h-1 bg-emerald-400 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          )}
          <h1 className="font-display text-3xl text-neutral-100 leading-tight">{lesson.title}</h1>
        </div>

        {!isChallenge && (
          <button
            onClick={() => setProjectSheetOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg hover:border-amber-400/40 transition-colors"
          >
            {selectedProject ? <Briefcase size={13} className="text-amber-400 shrink-0" /> : <Layers size={13} className="text-neutral-400 shrink-0" />}
            <div className="flex-1 text-left min-w-0">
              <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider leading-none">Applied to</p>
              <p className="font-display text-sm text-neutral-100 truncate mt-0.5">
                {selectedProject ? selectedProject.name : 'Generic exercise'}
              </p>
            </div>
            <span className="font-mono text-[10px] text-emerald-400 uppercase shrink-0">change</span>
          </button>
        )}

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
          <div className="flex border-b border-neutral-800">
            {[
              { id: 'read', label: '📖 Explain' },
              { id: 'example', label: '💡 Example' },
              { id: 'analogy', label: '🧠 Analogy' },
              { id: 'quiz', label: '🎯 Quiz me' },
              { id: 'video', label: '▶ Video' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setLearnMode(tab.id); if(tab.id === 'quiz' && !quizState && !quizLoading) loadQuiz(); }}
                className={`flex-1 py-2.5 font-mono text-xs transition-colors
                  ${learnMode === tab.id
                    ? 'bg-emerald-400/10 text-emerald-400 border-b-2 border-emerald-400'
                    : 'text-neutral-500 hover:text-neutral-300'}`}
              >
                {tab.label}
              </button>

            ))}
          </div>
          <div className="p-4">
            {learnMode === 'read' && (
              <p className="font-body text-neutral-200 leading-relaxed text-[15px]">{renderConcept(lesson.concept)}</p>
            )}
            {learnMode === 'example' && (
              <pre className="font-mono text-sm text-neutral-100 overflow-x-auto scrollbar-slim whitespace-pre-wrap">
                <code>{lesson.example}</code>
              </pre>
            )}
            {learnMode === 'analogy' && (
              <div className="space-y-3">
                <p className="font-body text-neutral-300 text-sm leading-relaxed">
                  <span className="text-emerald-400 font-bold">Think of it like this:</span>
                </p>
                <p className="font-body text-neutral-200 text-[15px] leading-relaxed">
                  {getAnalogy(lesson.id)}
                </p>
              </div>
            )}
            {learnMode === 'quiz' && (
              <div className="space-y-3">
                {!quizState && !quizLoading && (
                  <button onClick={loadQuiz} className="w-full py-3 bg-emerald-400/10 border border-emerald-400/30 rounded-lg font-mono text-sm text-emerald-400 hover:bg-emerald-400/20 transition-colors flex items-center justify-center gap-2">
                    <HelpCircle size={16} /> Generate a quiz question
                  </button>
                )}
                {quizLoading && <div className="flex items-center gap-2 text-neutral-400"><Loader2 size={14} className="animate-spin" /><span className="font-body text-sm">Generating quiz…</span></div>}
                {quizState && (
                  <div className="space-y-3">
                    <p className="font-body text-neutral-100 text-[15px] leading-relaxed font-medium">{quizState.question}</p>
                    <div className="space-y-2">
                      {quizState.options.map((opt, i) => {
                        const answered = quizState.selected !== null;
                        const isCorrect = i === quizState.correct;
                        const isSelected = i === quizState.selected;
                        return (
                          <button key={i} onClick={() => !answered && setQuizState(q => ({ ...q, selected: i }))}
                            className={`w-full p-3 rounded-lg border text-left font-body text-sm transition-colors
                              ${!answered ? 'border-neutral-700 hover:border-emerald-400/50 text-neutral-200' :
                                isCorrect ? 'border-emerald-400 bg-emerald-400/10 text-emerald-400' :
                                isSelected ? 'border-red-400 bg-red-400/10 text-red-400' :
                                'border-neutral-800 text-neutral-500'}`}>
                            <span className="font-mono text-xs mr-2">{String.fromCharCode(65 + i)}.</span>{opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizState.selected !== null && (
                      <div className={`p-3 rounded-lg border text-sm font-body ${quizState.selected === quizState.correct ? 'border-emerald-400/30 bg-emerald-400/5 text-emerald-400' : 'border-amber-400/30 bg-amber-400/5 text-amber-400'}`}>
                        {quizState.selected === quizState.correct ? '✓ Correct! ' : '✗ Not quite. '}{quizState.explanation}
                      </div>
                    )}
                    {quizState.selected !== null && (
                      <button onClick={() => setQuizState(null)} className="font-mono text-xs text-neutral-500 hover:text-emerald-400 flex items-center gap-1">
                        <RefreshCw size={12} /> New question
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            {learnMode === 'video' && (
              <div className="space-y-3">
                <p className="font-body text-neutral-400 text-sm">Search YouTube for a quick video on this topic:</p>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(lesson.title + ' tutorial for beginners')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  <span className="text-red-400 text-xl">▶</span>
                  <div>
                    <p className="font-mono text-sm text-neutral-100">{lesson.title} — beginner tutorial</p>
                    <p className="font-mono text-xs text-neutral-500 mt-0.5">Opens YouTube search →</p>
                  </div>
                </a>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(lesson.title + ' explained simply')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-neutral-800 border border-neutral-700 rounded-lg hover:border-neutral-600 transition-colors"
                >
                  <span className="text-neutral-400 text-xl">▶</span>
                  <div>
                    <p className="font-mono text-sm text-neutral-100">{lesson.title} — explained simply</p>
                    <p className="font-mono text-xs text-neutral-500 mt-0.5">Opens YouTube search →</p>
                  </div>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="bg-amber-400/5 border border-amber-400/30 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="font-mono text-xs text-amber-400 uppercase tracking-wider">
              Your turn{selectedProject ? ` · ${selectedProject.name}` : ''}
            </p>
            {customizing && <Loader2 className="animate-spin text-amber-400" size={12} />}
          </div>
          {customizing ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-3 bg-amber-400/10 rounded w-full"></div>
              <div className="h-3 bg-amber-400/10 rounded w-4/5"></div>
              <p className="font-mono text-xs text-amber-400/70 mt-2">Tailoring this lesson to {selectedProject?.name}…</p>
            </div>
          ) : (
            <p className="font-body text-neutral-100 leading-relaxed text-[15px]">{effectiveProblem}</p>
          )}
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden">
          <div className="px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
            <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Your code</p>
            <div className="flex items-center gap-2">
              <Code2 size={14} className="text-neutral-600" />
              {user.track !== 'web' && (
                <button onClick={runCode} disabled={running || !code.trim()}
                  className="flex items-center gap-1 px-2 py-1 bg-emerald-400/10 border border-emerald-400/30 rounded text-emerald-400 hover:bg-emerald-400/20 transition-colors disabled:opacity-40 font-mono text-xs">
                  {running ? <Loader2 size={11} className="animate-spin" /> : <Play size={11} />}
                  {running ? 'Running…' : 'Run ▶'}
                </button>
              )}
            </div>
          </div>
          <MonacoEditor
            height="180px"
            language={user.track === 'web' ? 'html' : 'python'}
            theme="vs-dark"
            value={code}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              readOnly: !!result?.correct,
              wordWrap: 'on',
              renderLineHighlight: 'line',
              padding: { top: 12, bottom: 12 },
              placeholder: codePlaceholder,
            }}
            onChange={(value) => {
              const v = value || '';
              setCode(v);
              try { localStorage.setItem(draftKey, v); } catch {}
            }}
          />
          {output !== null && (
            <div className="border-t border-neutral-800">
              <div className="px-4 py-2 border-b border-neutral-800 flex items-center gap-2">
                <Terminal size={12} className={output.error ? 'text-red-400' : 'text-emerald-400'} />
                <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Output</p>
                {output.code === 0 && !output.error && <span className="font-mono text-[9px] text-emerald-400 border border-emerald-400/30 px-1.5 py-0.5 rounded">OK</span>}
              </div>
              <pre className="px-4 py-3 font-mono text-sm overflow-x-auto scrollbar-slim whitespace-pre-wrap">
                {output.output && <span className="text-neutral-100">{output.output}</span>}
                {output.error && <span className="text-red-400">{output.error}</span>}
                {!output.output && !output.error && <span className="text-neutral-600">No output</span>}
              </pre>
            </div>
          )}
          {user.track === 'web' && code.trim() && (
            <div className="border-t border-neutral-800">
              <div className="px-4 py-2 border-b border-neutral-800 flex items-center gap-2">
                <Eye size={12} className="text-emerald-400" />
                <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Live Preview</p>
              </div>
              <iframe srcDoc={code} sandbox="allow-scripts" className="w-full h-48 bg-white" title="HTML Preview" />
            </div>
          )}
        </div>

        {result && (
          <div className={`border-2 rounded-xl p-4 slide-up ${result.correct ? 'border-emerald-400 bg-emerald-400/5' : 'border-amber-400/50 bg-amber-400/5'}`}>
            <div className="flex items-center gap-2 mb-2">
              {result.correct ? <Check className="text-emerald-400" size={18} /> : <RotateCw className="text-amber-400" size={18} />}
              <p className={`font-display font-bold ${result.correct ? 'text-emerald-400' : 'text-amber-400'}`}>
                {result.correct ? 'Nailed it.' : 'Almost — try again.'}
              </p>
            </div>
            <p className="font-body text-neutral-200 text-[14px] leading-relaxed">{result.feedback}</p>
            {result.hint && !result.correct && (
              <p className="font-mono text-xs text-neutral-400 mt-3 pt-3 border-t border-neutral-800">
                <span className="text-amber-400">hint:</span> {result.hint}
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="border border-red-500/50 bg-red-500/5 rounded-xl p-4 font-mono text-sm text-red-400">{error}</div>
        )}

        {failCount >= 1 && !result?.correct && (
          <div className="border border-amber-400/30 bg-amber-400/5 rounded-xl p-4 space-y-3">
            <p className="font-mono text-xs text-amber-400 uppercase tracking-wider">Stuck? No problem.</p>

            {hints.length > 0 && hintStep > 0 && (
              <div className="space-y-2">
                {hints.slice(0, hintStep).map((h, i) => (
                  <div key={i} className="flex gap-2 p-2.5 bg-neutral-900 rounded-lg">
                    <span className="font-mono text-xs text-amber-400 shrink-0">#{i+1}</span>
                    <p className="font-body text-sm text-neutral-200 leading-relaxed">{h}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {hintStep < 3 && !hintsLoading && (
                <button onClick={loadHints}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-400/10 border border-amber-400/30 rounded-lg font-mono text-xs text-amber-400 hover:bg-amber-400/20 transition-colors">
                  <HelpCircle size={13} />
                  {hintStep === 0 ? 'Give me a hint' : hintStep < 3 ? `Next hint (${hintStep}/3)` : ''}
                </button>
              )}
              {hintsLoading && <div className="flex items-center gap-1.5 font-mono text-xs text-neutral-500"><Loader2 size={12} className="animate-spin" /> Thinking…</div>}
              {hintStep >= 3 && !walkthrough && !walkthroughLoading && (
                <button onClick={loadWalkthrough}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 border border-neutral-700 rounded-lg font-mono text-xs text-neutral-300 hover:border-neutral-500 transition-colors">
                  <Eye size={13} /> Full walkthrough
                </button>
              )}
            </div>

            {walkthroughLoading && <div className="flex items-center gap-2 text-neutral-400"><Loader2 size={14} className="animate-spin" /><span className="font-body text-sm">Breaking it down…</span></div>}
            {walkthrough && <p className="font-body text-sm text-neutral-200 leading-relaxed whitespace-pre-line">{walkthrough}</p>}
          </div>
        )}

        <div className="flex gap-3">
          {!result?.correct ? (
            <PrimaryButton onClick={result ? tryAgain : submit} disabled={grading || !code.trim() || customizing} className="flex-1">
              {grading ? <><Loader2 className="animate-spin" size={18} /> Grading…</> :
               result ? <><RotateCw size={18} /> Try again</> :
               <>Submit <Send size={16} /></>}
            </PrimaryButton>
          ) : (
            <div className="flex-1 flex flex-col gap-2">
              <PrimaryButton onClick={finish} className="w-full">
                Claim {isChallenge ? '+75' : '+50'} XP <Award size={18} />
              </PrimaryButton>
              <button onClick={shareLesson}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-neutral-900 border border-neutral-700 rounded-xl font-mono text-xs text-neutral-400 hover:border-neutral-500 transition-colors">
                <Share2 size={13} /> Share this win
              </button>
            </div>
          )}
        </div>
      </div>

      <VoiceTutor user={user} currentLesson={lesson} />

      {projectSheetOpen && (
        <ProjectSheet
          user={user} currentId={selectedProjectId}
          onPick={(id) => { setSelectedProjectId(id); setProjectSheetOpen(false); onUpdateActiveProject(id); setResult(null); setCode(''); }}
          onClose={() => setProjectSheetOpen(false)}
          onAddNew={() => { setProjectSheetOpen(false); setProjectFormOpen(true); }}
        />
      )}
      {projectFormOpen && (
        <ProjectForm
          onSave={(data) => {
            const proj = { id: newId('proj'), ...data, createdAt: Date.now() };
            onUpdateActiveProject(proj.id, proj);
            setSelectedProjectId(proj.id);
            setProjectFormOpen(false);
            setResult(null); setCode('');
          }}
          onCancel={() => setProjectFormOpen(false)}
        />
      )}
      {cheatSheetOpen && <CheatSheet track={user.track} onClose={() => setCheatSheetOpen(false)} />}
    </div>
  );
}

// ============================================================================
// LIBRARY
// ============================================================================
function Library({ user, onStartLesson, onBack, onGenerateMore, generating }) {
  const allLessons = [...getLessonsForTrack(user.track), ...(user.generatedLessons || [])];
  const trackName = TRACKS.find(t => t.id === user.track)?.name || 'Lessons';

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <button onClick={onBack} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
          <ChevronLeft size={16} /> dashboard
        </button>
        <div>
          <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider mb-1">Library</p>
          <h1 className="font-display text-3xl text-neutral-100">{trackName}</h1>
          <p className="font-body text-neutral-400 text-sm mt-1">{user.completedLessons.length} of {allLessons.length} complete</p>
        </div>
        <div className="space-y-2">
          {allLessons.map((lesson, idx) => {
            const done = user.completedLessons.includes(lesson.id);
            const locked = idx > user.completedLessons.length;
            const current = idx === user.completedLessons.length;
            const projId = user.appliedLessons?.[lesson.id];
            const proj = projId ? (user.projects || []).find((p) => p.id === projId) : null;
            return (
              <button
                key={lesson.id}
                onClick={() => !locked && onStartLesson(lesson, false)}
                disabled={locked}
                className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 transition-all
                  ${done ? 'border-emerald-400/30 bg-emerald-400/5' : current ? 'border-emerald-400 bg-emerald-400/5 card-shadow' : 'border-neutral-800 bg-neutral-900/50'}
                  ${locked ? 'opacity-40 cursor-not-allowed' : 'hover:border-neutral-600'}`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-mono text-sm font-bold shrink-0
                  ${done ? 'bg-emerald-400 text-neutral-950' : current ? 'bg-emerald-400/20 text-emerald-400 border border-emerald-400' : 'bg-neutral-800 text-neutral-500'}`}>
                  {done ? <Check size={16} /> : locked ? <Lock size={14} /> : idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display text-base text-neutral-100">{lesson.title}</div>
                  <div className="font-mono text-xs text-neutral-500 mt-0.5 truncate">
                    {done && proj ? `Advanced ${proj.name}` : done ? 'Completed' : current ? 'Up next' : locked ? 'Locked' : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {user.completedLessons.length >= allLessons.length - 2 && (
          <button
            onClick={onGenerateMore} disabled={generating}
            className="w-full p-4 border-2 border-dashed border-neutral-700 hover:border-emerald-400/50 rounded-xl
              text-neutral-400 hover:text-emerald-400 transition-colors font-mono text-sm flex items-center justify-center gap-2"
          >
            {generating ? <><Loader2 className="animate-spin" size={16} /> Forging new lesson…</> : <><Sparkles size={16} /> Generate next lesson</>}
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PROJECTS VIEW
// ============================================================================
function ProjectsView({ user, onBack, onAdd, onEdit, onDelete, onSetActive }) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const projects = user.projects || [];

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <button onClick={onBack} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
          <ChevronLeft size={16} /> dashboard
        </button>
        <div>
          <p className="font-mono text-xs text-amber-400 uppercase tracking-wider mb-1">My Projects</p>
          <h1 className="font-display text-3xl text-neutral-100">What you're building.</h1>
          <p className="font-body text-neutral-400 text-sm mt-1">Lessons get rewritten to advance these. Add anything you're working on or want to build.</p>
        </div>
        <div className="space-y-3">
          {projects.length === 0 && (
            <div className="border-2 border-dashed border-neutral-700 rounded-xl p-6 text-center">
              <Briefcase className="mx-auto text-neutral-600 mb-2" size={28} />
              <p className="font-display text-base text-neutral-300">No projects yet</p>
              <p className="font-mono text-xs text-neutral-500 mt-1">Add one to make every lesson real.</p>
            </div>
          )}
          {projects.map((p) => {
            const appliedCount = Object.values(user.appliedLessons || {}).filter((pid) => pid === p.id).length;
            const isActive = user.activeProjectId === p.id;
            return (
              <div key={p.id} className={`p-4 border-2 rounded-xl transition-all ${isActive ? 'border-amber-400/50 bg-amber-400/5 card-shadow-amber' : 'border-neutral-800 bg-neutral-900/50'}`}>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-400/10 text-amber-400 rounded-lg shrink-0"><Briefcase size={16} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-lg text-neutral-100 truncate">{p.name}</h3>
                      {isActive && <span className="font-mono text-[9px] text-amber-400 uppercase border border-amber-400/40 rounded px-1.5 py-0.5">Active</span>}
                    </div>
                    <p className="font-body text-sm text-neutral-400 leading-relaxed mt-1">{p.description}</p>
                    <p className="font-mono text-xs text-emerald-400 mt-2">{appliedCount} {appliedCount === 1 ? 'lesson' : 'lessons'} applied</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {!isActive && (
                    <button onClick={() => onSetActive(p.id)} className="px-2 py-1.5 border border-emerald-400/40 text-emerald-400 rounded text-xs font-mono hover:bg-emerald-400/10 transition-colors">Set active</button>
                  )}
                  <button onClick={() => setEditing(p)} className={`px-2 py-1.5 border border-neutral-700 text-neutral-300 rounded text-xs font-mono hover:border-neutral-500 transition-colors flex items-center justify-center gap-1 ${isActive ? 'col-span-1' : ''}`}>
                    <Edit3 size={11} /> Edit
                  </button>
                  <button onClick={() => setConfirmDelete(p.id)} className={`px-2 py-1.5 border border-red-500/30 text-red-400 rounded text-xs font-mono hover:bg-red-500/10 transition-colors flex items-center justify-center gap-1 ${isActive ? 'col-span-1' : ''}`}>
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
                {confirmDelete === p.id && (
                  <div className="mt-2 pt-3 border-t border-neutral-800">
                    <p className="font-mono text-xs text-red-400 mb-2">Delete {p.name}?</p>
                    <div className="flex gap-2">
                      <button onClick={() => setConfirmDelete(null)} className="flex-1 px-2 py-1.5 border border-neutral-700 rounded text-xs font-mono">Cancel</button>
                      <button onClick={() => { onDelete(p.id); setConfirmDelete(null); }} className="flex-1 px-2 py-1.5 bg-red-500 text-neutral-950 rounded text-xs font-mono font-bold">Delete</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button onClick={() => setAdding(true)} className="w-full p-4 border-2 border-dashed border-neutral-700 hover:border-amber-400/50 rounded-xl text-neutral-400 hover:text-amber-400 transition-colors font-mono text-sm flex items-center justify-center gap-2">
          <Plus size={16} /> Add a project
        </button>
      </div>
      {adding && <ProjectForm onSave={(data) => { onAdd(data); setAdding(false); }} onCancel={() => setAdding(false)} />}
      {editing && <ProjectForm initial={editing} onSave={(data) => { onEdit(editing.id, data); setEditing(null); }} onCancel={() => setEditing(null)} />}
    </div>
  );
}

// ============================================================================
// STREAK CALENDAR
// ============================================================================
function StreakCalendar({ activityLog = {} }) {
  const days = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().split('T')[0];
    const count = activityLog[key] || 0;
    days.push({ key, count, dayLabel: d.toLocaleDateString('en', { weekday: 'short' }).slice(0,1) });
  }
  const getColor = (count) => {
    if (count === 0) return 'bg-neutral-800';
    if (count === 1) return 'bg-emerald-900';
    if (count === 2) return 'bg-emerald-700';
    return 'bg-emerald-400';
  };
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
      <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider mb-3">Activity — last 28 days</p>
      <div className="grid grid-cols-7 gap-1">
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <div key={i} className="text-center font-mono text-[9px] text-neutral-600">{d}</div>
        ))}
        {days.map((day) => (
          <div
            key={day.key}
            title={`${day.key}: ${day.count} lesson${day.count !== 1 ? 's' : ''}`}
            className={`h-5 rounded-sm ${getColor(day.count)} transition-colors`}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className="font-mono text-[9px] text-neutral-600">Less</span>
        {['bg-neutral-800','bg-emerald-900','bg-emerald-700','bg-emerald-400'].map((c,i) => (
          <div key={i} className={`h-3 w-3 rounded-sm ${c}`} />
        ))}
        <span className="font-mono text-[9px] text-neutral-600">More</span>
      </div>
    </div>
  );
}

// ============================================================================
// PROFILE
// ============================================================================
function Profile({ user, onBack, onReset }) {
  const [confirming, setConfirming] = useState(false);
  const lvl = computeLevel(user.xp);

  return (
    <div className="min-h-screen grid-bg pb-20">
      <div className="max-w-md mx-auto px-5 pt-8 space-y-5 slide-up">
        <button onClick={onBack} className="text-neutral-500 hover:text-emerald-400 flex items-center gap-1 text-sm font-mono">
          <ChevronLeft size={16} /> dashboard
        </button>
        <div>
          <p className="font-mono text-xs text-emerald-400 uppercase tracking-wider mb-1">Profile</p>
          <h1 className="font-display text-3xl text-neutral-100">{user.name}</h1>
          <p className="font-mono text-xs text-neutral-500 mt-1">
            {AGE_GROUPS.find(g => g.id === user.ageGroup)?.sublabel} · {TRACKS.find(t => t.id === user.track)?.name}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Level</p>
            <p className="font-display text-3xl font-bold text-emerald-400 mt-1">{lvl}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Total XP</p>
            <p className="font-display text-3xl text-neutral-100 mt-1">{user.xp}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Streak</p>
            <p className="font-display text-3xl text-amber-400 mt-1 flex items-center gap-2">{user.streak}<Flame size={20} /></p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">Projects</p>
            <p className="font-display text-3xl text-neutral-100 mt-1 flex items-center gap-2">{(user.projects || []).length}<Briefcase size={18} className="text-amber-400" /></p>
          </div>
        </div>
        <StreakCalendar activityLog={user.activityLog || {}} />

        <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-4 space-y-2">
          <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">About FORGE</p>
          <p className="font-body text-neutral-300 text-sm leading-relaxed">
            FORGE is an AI-powered coding education platform built for schools, classrooms, and self-learners. Every lesson is personalized by an AI tutor and advances a real project the student is building — not a made-up exercise nobody cares about.
          </p>
        </div>
        <div className="pt-4">
          {!confirming ? (
            <button onClick={() => setConfirming(true)} className="w-full px-4 py-3 border border-red-500/40 text-red-400 font-mono text-sm rounded-lg hover:bg-red-500/10 transition-colors">
              Reset all progress
            </button>
          ) : (
            <div className="space-y-2">
              <p className="font-mono text-xs text-red-400 text-center">This wipes everything. Are you sure?</p>
              <div className="flex gap-2">
                <button onClick={() => setConfirming(false)} className="flex-1 px-4 py-3 border border-neutral-700 text-neutral-300 font-mono text-sm rounded-lg">Cancel</button>
                <button onClick={onReset} className="flex-1 px-4 py-3 bg-red-500 text-neutral-950 font-mono font-bold text-sm rounded-lg">Yes, reset</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('loading');
  const [activeLesson, setActiveLesson] = useState(null);
  const [activeIsChallenge, setActiveIsChallenge] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [genError, setGenError] = useState(null);
  const [projectSheetOpen, setProjectSheetOpen] = useState(false);
  const [dashAddOpen, setDashAddOpen] = useState(false);
  const [certificate, setCertificate] = useState(null); // trackName string

  useEffect(() => {
    (async () => {
      const u = await loadUser();
      if (u) {
        const updated = applyDailyVisit(u);
        setUser(updated);
        if (updated.lastActive !== u.lastActive) saveUser(updated);
        setView('dashboard');
      } else {
        setView('welcome');
      }
    })();
  }, []);

  useEffect(() => { if (user) saveUser(user); }, [user]);

  const handleWelcomeComplete = (newUser) => { setUser(newUser); setView('dashboard'); };

  const switchTrack = (newTrack) => {
    setUser((u) => {
      const prev = u.trackProgress || {};
      const saved = {
        completedLessons: u.completedLessons || [],
        generatedLessons: u.generatedLessons || [],
        xp: u.xp,
        streak: u.streak,
      };
      const newTrackData = prev[newTrack] || { completedLessons: [], generatedLessons: [] };
      return {
        ...u,
        track: newTrack,
        completedLessons: newTrackData.completedLessons,
        generatedLessons: newTrackData.generatedLessons,
        trackProgress: { ...prev, [u.track]: saved },
      };
    });
  };

  const startLesson = (lesson, isChallenge) => {
    setActiveLesson(lesson); setActiveIsChallenge(isChallenge); setView('lesson');
  };

  const completeLesson = (xpGained, projectIdUsed) => {
    setUser((u) => {
      const today = todayStr();
      const log = u.activityLog || {};
      const updates = { ...u, xp: u.xp + xpGained, activityLog: { ...log, [today]: (log[today] || 0) + 1 } };
      if (activeIsChallenge) {
        updates.dailyChallengeDone = true;
      } else if (!u.completedLessons.includes(activeLesson.id)) {
        updates.completedLessons = [...u.completedLessons, activeLesson.id];
        if (projectIdUsed) updates.appliedLessons = { ...u.appliedLessons, [activeLesson.id]: projectIdUsed };
        const trackLessons = getLessonsForTrack(u.track);
        const newCompleted = [...u.completedLessons, activeLesson.id];
        const trackDone = trackLessons.every(l => newCompleted.includes(l.id));
        if (trackDone) {
          const trackName = TRACKS.find(t => t.id === u.track)?.name || 'Track';
          setTimeout(() => setCertificate(trackName), 400);
        }
      }
      return updates;
    });
    setActiveLesson(null);
    setView('dashboard');
  };

  const openChallenge = async () => {
    if (user.dailyChallengeDate === todayStr() && user.dailyChallenge) {
      if (user.dailyChallengeDone) return;
      startLesson(user.dailyChallenge, true); return;
    }
    setLoadingChallenge(true);
    try {
      const challenge = await generateDailyChallenge(user.ageGroup, computeLevel(user.xp));
      const updated = { ...user, dailyChallenge: challenge, dailyChallengeDate: todayStr(), dailyChallengeDone: false };
      setUser(updated); startLesson(challenge, true);
    } catch (e) {
      setGenError("Couldn't generate challenge. Try again soon.");
      setTimeout(() => setGenError(null), 3000);
    } finally { setLoadingChallenge(false); }
  };

  const generateMoreLessons = async () => {
    setGenerating(true);
    try {
      const allLessons = [...getLessonsForTrack(user.track), ...(user.generatedLessons || [])];
      const newLesson = await generateLesson(user.ageGroup, allLessons.map((l) => l.title), user.track);
      setUser((u) => ({ ...u, generatedLessons: [...(u.generatedLessons || []), newLesson] }));
    } catch (e) {
      setGenError("Couldn't forge new lesson. Try again soon.");
      setTimeout(() => setGenError(null), 3000);
    } finally { setGenerating(false); }
  };

  const handleReset = async () => { await clearUser(); setUser(null); setView('welcome'); };

  const addProject = (data) => {
    setUser((u) => {
      const proj = { id: newId('proj'), ...data, createdAt: Date.now() };
      return { ...u, projects: [...(u.projects || []), proj], activeProjectId: u.activeProjectId || proj.id };
    });
  };

  const editProject = (id, data) => {
    setUser((u) => {
      const cleaned = { ...(u.customizedProblems || {}) };
      Object.keys(cleaned).forEach((k) => { if (k.endsWith(`-${id}`)) delete cleaned[k]; });
      return { ...u, projects: u.projects.map((p) => p.id === id ? { ...p, ...data } : p), customizedProblems: cleaned };
    });
  };

  const deleteProject = (id) => {
    setUser((u) => {
      const projects = u.projects.filter((p) => p.id !== id);
      const newActive = u.activeProjectId === id ? (projects[0]?.id || null) : u.activeProjectId;
      const cleanedCache = { ...(u.customizedProblems || {}) };
      Object.keys(cleanedCache).forEach((k) => { if (k.endsWith(`-${id}`)) delete cleanedCache[k]; });
      const cleanedApplied = { ...(u.appliedLessons || {}) };
      Object.keys(cleanedApplied).forEach((k) => { if (cleanedApplied[k] === id) delete cleanedApplied[k]; });
      return { ...u, projects, activeProjectId: newActive, customizedProblems: cleanedCache, appliedLessons: cleanedApplied };
    });
  };

  const setActiveProject = (id, newProjectIfAny = null) => {
    setUser((u) => {
      let projects = u.projects || [];
      if (newProjectIfAny) projects = [...projects, newProjectIfAny];
      return { ...u, projects, activeProjectId: id };
    });
  };

  const saveCustomization = (key, value) => {
    setUser((u) => ({ ...u, customizedProblems: { ...(u.customizedProblems || {}), [key]: value } }));
  };

  return (
    <>
      <style>{FONT_STYLES}</style>
      <div className="font-body min-h-screen bg-neutral-950 text-neutral-100">
        {view === 'loading' && (
          <div className="min-h-screen flex items-center justify-center grid-bg">
            <Loader2 className="animate-spin text-emerald-400" size={32} />
          </div>
        )}
        {view === 'welcome' && <Welcome onComplete={handleWelcomeComplete} />}
        {view === 'dashboard' && user && (
          <Dashboard user={user} onStartLesson={startLesson} onOpenLibrary={() => setView('library')}
            onOpenProfile={() => setView('profile')} onOpenProjects={() => setView('projects')}
            onOpenLeaderboard={() => setView('leaderboard')}
            onOpenChallenge={loadingChallenge ? () => {} : openChallenge}
            onPickProject={() => setProjectSheetOpen(true)}
            onSwitchTrack={switchTrack} />
        )}
        {view === 'dashboard' && user && <VoiceTutor user={user} currentLesson={null} />}
        {view === 'lesson' && activeLesson && user && (
          <LessonView lesson={activeLesson} user={user} onComplete={completeLesson}
            onBack={() => { setActiveLesson(null); setView('dashboard'); }}
            isChallenge={activeIsChallenge}
            onUpdateActiveProject={(id, newProj) => setActiveProject(id, newProj)}
            onSaveCustomization={saveCustomization} />
        )}
        {view === 'library' && user && (
          <Library user={user} onStartLesson={startLesson} onBack={() => setView('dashboard')}
            onGenerateMore={generateMoreLessons} generating={generating} />
        )}
        {view === 'projects' && user && (
          <ProjectsView user={user} onBack={() => setView('dashboard')}
            onAdd={addProject} onEdit={editProject} onDelete={deleteProject} onSetActive={setActiveProject} />
        )}
        {view === 'profile' && user && (
          <Profile user={user} onBack={() => setView('dashboard')} onReset={handleReset} />
        )}
        {view === 'leaderboard' && user && (
          <LeaderboardView user={user} onBack={() => setView('dashboard')} />
        )}
        {certificate && user && (
          <CertificateModal user={user} trackName={certificate} onClose={() => setCertificate(null)} />
        )}
        {projectSheetOpen && user && (
          <ProjectSheet user={user} currentId={user.activeProjectId}
            onPick={(id) => { setActiveProject(id); setProjectSheetOpen(false); }}
            onClose={() => setProjectSheetOpen(false)}
            onAddNew={() => { setProjectSheetOpen(false); setDashAddOpen(true); }} />
        )}
        {dashAddOpen && (
          <ProjectForm onSave={(data) => { addProject(data); setDashAddOpen(false); }} onCancel={() => setDashAddOpen(false)} />
        )}
        {loadingChallenge && (
          <div className="fixed inset-0 bg-neutral-950/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-neutral-900 border border-emerald-400/30 rounded-xl p-6 flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-emerald-400" size={28} />
              <p className="font-mono text-sm text-neutral-300">Forging today's challenge…</p>
            </div>
          </div>
        )}
        {genError && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-500/10 border border-red-500/40 text-red-400 px-4 py-2 rounded-lg font-mono text-sm z-50">
            {genError}
          </div>
        )}
      </div>
    </>
  );
}
