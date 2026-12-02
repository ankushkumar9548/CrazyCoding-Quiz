/**
 * ═══════════════════════════════════════════════════════════
 *  CrazyCoding Quiz Practice — script.js
 *  Subject : Front-End Web Development (HTML, CSS & JS)
 *  Author  : Mr. Ankush (Assistant Professor, CSE)
 *  Format  : 50 random questions per attempt from selected unit
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

/* ════════════════════════════════════════════════════════════
   1.  ALL TOPIC IDs IN QUESTION BANK
════════════════════════════════════════════════════════════ */
const ALL_HTML_TOPICS = ['t1','t2','t3','t4','t5','t6','t7','t8','t9','t10','t11','t12','t13','t14','t15','t16'];
const ALL_CSS_TOPICS  = ['c1','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11','c12','c13','c14','c15','c16','c17','c18'];
const ALL_JS_TOPICS   = ['js1','js2','js3','js4','js5'];
const ALL_TOPICS      = [...ALL_HTML_TOPICS, ...ALL_CSS_TOPICS, 'custom_core', ...ALL_JS_TOPICS];

/* ════════════════════════════════════════════════════════════
   2.  QUESTION BANK  (HTML Unit I + CSS Unit II + Core Essentials — 206 Qs)
       100 are picked at random for each quiz session.
════════════════════════════════════════════════════════════ */
const QUESTION_BANK = {

  /* ── UNIT 1 ─────────────────────────────────────────── */

  t1: [ // Introduction to Front-End Development


     {
  q: 'Which tag is used to associate a text label with a form control?',
  options: ['<input>', '<label>', '<form>', '<caption>'],
  correct: 1,
  explanation: 'The <label> tag associates a text label with a form control.'
},
{
  q: 'Which semantic tag is commonly used for copyright information or closing details at the bottom of a page or section?',
  options: ['<header>', '<section>', '<footer>', '<aside>'],
  correct: 2,
  explanation: 'The <footer> tag is commonly used for copyright information and closing details.'
},
{
  q: 'Which value of flex-direction lays flex items vertically from top to bottom?',
  options: ['row', 'column', 'vertical', 'column-reverse'],
  correct: 1,
  explanation: 'The column value arranges flex items vertically from top to bottom.'
},
{
  q: 'Which CSS property controls the space between grid rows and columns?',
  options: ['margin', 'padding', 'gap', 'spacing'],
  correct: 2,
  explanation: 'The gap property controls the space between rows and columns in CSS Grid.'
},
{
  q: 'Which tag provides a caption or title for an HTML table?',
  options: ['<title>', '<caption>', '<thead>', '<label>'],
  correct: 1,
  explanation: 'The <caption> tag defines a caption or title for an HTML table.'
},
{
  q: "Which HTML attribute opens a link in a new browsing context when set to '_blank'?",
  options: ['href', 'target', 'rel', 'open'],
  correct: 1,
  explanation: "The target attribute with the value '_blank' opens a link in a new browsing context."
},
{
  q: 'Which CSS pseudo-class applies styles when the pointer is over an element?',
  options: [':active', ':focus', ':hover', ':visited'],
  correct: 2,
  explanation: 'The :hover pseudo-class applies styles when the pointer is positioned over an element.'
},
{
  q: 'Which HTML tag is used to include JavaScript in a page?',
  options: ['<javascript>', '<js>', '<script>', '<code>'],
  correct: 2,
  explanation: 'The <script> tag is used to include or execute JavaScript in an HTML page.'
},
{
  q: 'What is the purpose of the viewport meta tag commonly used for responsive pages?',
  options: [
    'To change the page title',
    "To control the viewport's size and scaling",
    'To add animations',
    'To load JavaScript'
  ],
  correct: 1,
  explanation: 'The viewport meta tag controls the viewport size and scaling, helping pages display properly on different devices.'
},
{
  q: 'Which HTML attribute is used to give an element a unique identifier for CSS or JavaScript?',
  options: ['class', 'name', 'id', 'key'],
  correct: 2,
  explanation: 'The id attribute gives an HTML element a unique identifier that can be targeted by CSS or JavaScript.'
},
{
  q: 'Which property is used to round the corners of a box?',
  options: ['corner-radius', 'border-radius', 'box-radius', 'radius'],
  correct: 1,
  explanation: 'The border-radius property is used to create rounded corners.'
},
{
  q: 'Which value of display hides an element and removes it from normal layout flow?',
  options: ['hidden', 'invisible', 'none', 'remove'],
  correct: 2,
  explanation: 'display: none hides the element and removes it from the normal layout flow.'
},
{
  q: 'What is the default value of the CSS position property?',
  options: ['relative', 'absolute', 'fixed', 'static'],
  correct: 3,
  explanation: 'The default value of the CSS position property is static.'
},
{
  q: 'What does box-sizing: border-box do?',
  options: [
    'Excludes padding from the width',
    'Includes padding and border within the specified width and height',
    'Removes the border',
    'Doubles the element width'
  ],
  correct: 1,
  explanation: 'border-box includes the element’s padding and border within its specified width and height.'
},
{
  q: 'What is a key principle of responsive web design?',
  options: [
    'Use only fixed-width layouts',
    'Design pages to adapt to different screen sizes',
    'Avoid media queries',
    'Use only desktop layouts'
  ],
  correct: 1,
  explanation: 'Responsive web design allows a webpage to adapt to different screen sizes and devices.'
},
{
  q: 'Which CSS property names the keyframes animation to apply?',
  options: ['animation-name', 'keyframe-name', 'animation-key', 'keyframes'],
  correct: 0,
  explanation: 'The animation-name property specifies the name of the keyframes animation to apply.'
},
{
  q: 'Which property controls the time taken by a CSS transition?',
  options: ['transition-speed', 'transition-delay', 'transition-duration', 'transition-time'],
  correct: 2,
  explanation: 'The transition-duration property specifies how long a transition takes to complete.'
},
{
  q: "Which unit is relative to the root element's font size?",
  options: ['em', '%', 'rem', 'px'],
  correct: 2,
  explanation: 'The rem unit is relative to the font size of the root HTML element.'
},
{
  q: 'What is the purpose of a media query?',
  options: [
    'To add JavaScript',
    'To apply CSS based on device or viewport conditions',
    'To create HTML elements',
    'To load images'
  ],
  correct: 1,
  explanation: 'Media queries apply CSS rules based on conditions such as screen width, height, or device characteristics.'
},
{
  q: 'Which CSS layout system is particularly suited to two-dimensional rows and columns?',
  options: ['Flexbox', 'Grid', 'Float', 'Inline-block'],
  correct: 1,
  explanation: 'CSS Grid is designed for two-dimensional layouts using rows and columns.'
},
{
  q: 'Which CSS layout system is designed for arranging items in rows or columns along one dimension at a time?',
  options: ['CSS Grid', 'Flexbox', 'Table Layout', 'Positioning'],
  correct: 1,
  explanation: 'Flexbox is a one-dimensional layout system for arranging items in a row or a column.'
},
{
  q: 'What is the output effect of this CSS? p { display: none; }',
  options: [
    'The paragraph becomes transparent',
    'The paragraph becomes bold',
    'The paragraph is hidden and removed from layout',
    'The paragraph moves to the top'
  ],
  correct: 2,
  explanation: 'display: none hides the paragraph and removes it from the normal document layout.'
},
{
  q: 'What is the content width? .box { width: 200px; padding: 10px; border: 2px solid; box-sizing: border-box; }',
  options: ['200px', '180px', '176px', '224px'],
  correct: 2,
  explanation: 'With border-box, the total width is 200px. Content width is 200 - 20px padding - 4px border = 176px.'
},
{
  q: "Which property creates space outside an element's border?",
  options: ['padding', 'margin', 'border-spacing', 'gap'],
  correct: 1,
  explanation: 'The margin property creates space outside an element’s border.'
},
{
  q: 'In the CSS box model, what lies between the content and the border?',
  options: ['Margin', 'Padding', 'Width', 'Outline'],
  correct: 1,
  explanation: 'Padding is the space between an element’s content and its border.'
},



     
    {
      q: 'Which of the following technologies is used for the structure of a web page?',
      options: ['CSS', 'JavaScript', 'HTML', 'PHP'],
      correct: 2,
      explanation: 'HTML (HyperText Markup Language) defines the structure and content of a web page.'
    },
    {
      q: 'Front-end web development primarily deals with:',
      options: ['Server-side logic', 'Database management', 'User interface and user experience', 'Network configuration'],
      correct: 2,
      explanation: 'Front-end development focuses on building the visual interface that users interact with directly in the browser.'
    },
    {
      q: 'Which language is responsible for making a web page interactive?',
      options: ['HTML', 'CSS', 'SQL', 'JavaScript'],
      correct: 3,
      explanation: 'JavaScript adds interactivity such as dynamic content, animations, and event handling to web pages.'
    },
    {
      q: 'The "trinity" of front-end web development consists of:',
      options: ['HTML, CSS, PHP', 'HTML, CSS, JavaScript', 'HTML, Bootstrap, jQuery', 'CSS, React, Node.js'],
      correct: 1,
      explanation: 'HTML, CSS, and JavaScript are the three core technologies of front-end development.'
    },
    {
      q: 'What does CSS stand for?',
      options: ['Cascading Style Sheets', 'Computer Style Syntax', 'Creative Style Standards', 'Colorful Styling Script'],
      correct: 0,
      explanation: 'CSS stands for Cascading Style Sheets. It is used to control the presentation and layout of web pages.'
    },
    {
      q: 'Which of these is a front-end JavaScript framework/library?',
      options: ['Django', 'Laravel', 'React', 'Flask'],
      correct: 2,
      explanation: 'React is a popular JavaScript library for building user interfaces, used in front-end development.'
    },
    {
      q: 'A web browser renders which type of code to display a web page?',
      options: ['Python', 'HTML/CSS/JS', 'Java', 'C++'],
      correct: 1,
      explanation: 'Web browsers parse and render HTML, CSS, and JavaScript to display web pages.'
    },
  ],

  t2: [ // Internet and World Wide Web
    {
      q: 'Who is credited with inventing the World Wide Web?',
      options: ['Bill Gates', 'Steve Jobs', 'Tim Berners-Lee', 'Vint Cerf'],
      correct: 2,
      explanation: 'Tim Berners-Lee invented the World Wide Web in 1989 while working at CERN.'
    },
    {
      q: 'What does HTTP stand for?',
      options: ['HyperText Transfer Protocol', 'High Tech Transfer Program', 'HyperText Transmission Protocol', 'Host Transfer Protocol'],
      correct: 0,
      explanation: 'HTTP stands for HyperText Transfer Protocol, the foundation of data communication on the Web.'
    },
    {
      q: 'The Internet is best described as:',
      options: ['A single computer', 'A global network of interconnected computers', 'A web browser', 'A type of software'],
      correct: 1,
      explanation: 'The Internet is a global network of billions of computers and devices connected using standardized protocols.'
    },
    {
      q: 'What is a URL?',
      options: ['Uniform Resource Locator', 'Universal Rendering Language', 'Unified Resource Link', 'User Request Layer'],
      correct: 0,
      explanation: 'A URL (Uniform Resource Locator) is the address used to access a resource on the Internet.'
    },
    {
      q: 'HTTPS differs from HTTP in that it:',
      options: ['Loads pages faster', 'Uses a secure encrypted connection', 'Supports only images', 'Works without a browser'],
      correct: 1,
      explanation: 'HTTPS uses TLS/SSL encryption to secure the data transferred between the browser and the server.'
    },
    {
      q: 'Which protocol is used to send email?',
      options: ['FTP', 'HTTP', 'SMTP', 'DNS'],
      correct: 2,
      explanation: 'SMTP (Simple Mail Transfer Protocol) is used for sending emails across the Internet.'
    },
    {
      q: 'DNS stands for:',
      options: ['Dynamic Network System', 'Domain Name System', 'Data Naming Service', 'Distributed Node Server'],
      correct: 1,
      explanation: 'DNS (Domain Name System) translates domain names (e.g., google.com) into IP addresses.'
    },
  ],

  t3: [ // Web Browsers and Web Servers
    {
      q: 'Which of the following is a popular web browser?',
      options: ['Apache', 'Nginx', 'Google Chrome', 'MySQL'],
      correct: 2,
      explanation: 'Google Chrome is one of the most widely used web browsers for accessing the Internet.'
    },
    {
      q: 'A web server\'s primary role is to:',
      options: ['Store user passwords', 'Serve web pages to clients upon request', 'Design web pages', 'Manage CSS files'],
      correct: 1,
      explanation: 'A web server processes incoming HTTP requests and responds by serving the requested web page or resource.'
    },
    {
      q: 'Apache and Nginx are examples of:',
      options: ['Web browsers', 'Web servers', 'Programming languages', 'Database systems'],
      correct: 1,
      explanation: 'Apache HTTP Server and Nginx are two of the most popular open-source web server software packages.'
    },
    {
      q: 'What is the default port number for HTTP?',
      options: ['443', '8080', '21', '80'],
      correct: 3,
      explanation: 'HTTP uses port 80 by default. HTTPS uses port 443.'
    },
    {
      q: 'A browser\'s rendering engine is responsible for:',
      options: ['Downloading files', 'Parsing and displaying HTML/CSS', 'Handling email', 'Managing DNS queries'],
      correct: 1,
      explanation: 'The rendering engine (e.g., Blink in Chrome, Gecko in Firefox) parses HTML and CSS to render the page visually.'
    },
  ],

  t4: [ // Website Architecture
    {
      q: 'In a client-server architecture, the client is typically:',
      options: ['The database', 'The web browser', 'The hosting company', 'The CSS file'],
      correct: 1,
      explanation: 'In web architecture, the client (usually a browser) requests resources from the server.'
    },
    {
      q: 'A three-tier web architecture consists of:',
      options: ['HTML, CSS, JS', 'Client, Application Server, Database', 'Browser, Router, ISP', 'Frontend, Middle, Backend'],
      correct: 1,
      explanation: 'Three-tier architecture separates concerns into the presentation layer (client), logic layer (app server), and data layer (database).'
    },
    {
      q: 'A static website delivers:',
      options: ['Content generated per-user dynamically', 'Fixed pre-built HTML files the same to all users', 'Real-time database queries', 'Server-side scripts only'],
      correct: 1,
      explanation: 'Static websites serve the same pre-built HTML, CSS, and JS files to all visitors without server-side processing.'
    },
  ],

  t5: [ // Structure of an HTML Document
    {
      q: 'Which declaration must appear at the very beginning of an HTML5 document?',
      options: ['<html>', '<head>', '<!DOCTYPE html>', '<meta charset="UTF-8">'],
      correct: 2,
      explanation: '<!DOCTYPE html> must be the first line of an HTML5 document to instruct the browser to use HTML5 parsing.'
    },
    {
      q: 'Which tag contains meta-information about the HTML document?',
      options: ['<body>', '<header>', '<head>', '<meta>'],
      correct: 2,
      explanation: 'The <head> element contains meta-information like the title, character set, stylesheets, and scripts.'
    },
    {
      q: 'The visible content of a web page is placed inside:',
      options: ['<html>', '<head>', '<title>', '<body>'],
      correct: 3,
      explanation: 'All visible content (text, images, links, etc.) that appears in the browser window is placed inside the <body> tag.'
    },
    {
      q: 'Which tag sets the text displayed in the browser\'s tab?',
      options: ['<header>', '<h1>', '<title>', '<caption>'],
      correct: 2,
      explanation: 'The <title> tag inside <head> sets the document title shown in the browser tab and in search results.'
    },
    {
      q: 'Which attribute specifies the character encoding in a <meta> tag?',
      options: ['lang', 'charset', 'content', 'type'],
      correct: 1,
      explanation: 'The charset attribute in <meta charset="UTF-8"> specifies the character encoding for the document.'
    },
    {
      q: 'HTML tags are enclosed in:',
      options: ['Curly braces { }', 'Parentheses ( )', 'Angle brackets < >', 'Square brackets [ ]'],
      correct: 2,
      explanation: 'HTML tags are written inside angle brackets, e.g., <p>, <div>, <a>.'
    },
    {
      q: 'An HTML attribute provides:',
      options: ['Styling information only', 'Additional information about an element', 'JavaScript behavior', 'Database connection details'],
      correct: 1,
      explanation: 'Attributes provide additional information or configuration for HTML elements, e.g., href in <a href="...">'
    },
  ],

  t6: [ // HTML5 Elements
    {
      q: 'Which HTML5 element is used to draw graphics on the fly via JavaScript?',
      options: ['<svg>', '<canvas>', '<picture>', '<figure>'],
      correct: 1,
      explanation: 'The <canvas> element provides a bitmap drawing surface that is manipulated via the JavaScript Canvas API.'
    },
    {
      q: '<article> in HTML5 represents:',
      options: ['A hyperlink', 'A self-contained, independently distributable piece of content', 'A navigation bar', 'A style block'],
      correct: 1,
      explanation: '<article> is a semantic element for self-contained content like blog posts, news stories, or forum posts.'
    },
    {
      q: 'Which HTML5 input type allows date selection?',
      options: ['type="calendar"', 'type="datetime"', 'type="date"', 'type="picker"'],
      correct: 2,
      explanation: '<input type="date"> renders a date picker control in supporting browsers.'
    },
    {
      q: 'The <details> element in HTML5 creates:',
      options: ['A table of details', 'A disclosure widget the user can open/close', 'An inline definition', 'A comment block'],
      correct: 1,
      explanation: '<details> creates a disclosure widget. Paired with <summary>, it creates an expandable section.'
    },
    {
      q: 'Which element is used to define a client-side script in HTML5?',
      options: ['<code>', '<script>', '<style>', '<link>'],
      correct: 1,
      explanation: 'The <script> element embeds or references JavaScript code that runs in the browser.'
    },
  ],

  t7: [ // Headings and Paragraphs
    {
      q: 'HTML provides how many levels of heading elements?',
      options: ['3', '4', '5', '6'],
      correct: 3,
      explanation: 'HTML has six heading elements: <h1> through <h6>, with <h1> being the most important.'
    },
    {
      q: 'Which heading tag produces the largest text by default?',
      options: ['<h6>', '<h3>', '<h1>', '<heading>'],
      correct: 2,
      explanation: '<h1> is the highest-level heading and is rendered with the largest default font size.'
    },
    {
      q: 'The <p> tag defines:',
      options: ['A hyperlink', 'A paragraph', 'A preformatted block', 'A picture'],
      correct: 1,
      explanation: 'The <p> tag defines a paragraph. Browsers add a margin before and after each paragraph by default.'
    },
    {
      q: 'Which tag preserves whitespace and displays text in a fixed-width font?',
      options: ['<code>', '<kbd>', '<pre>', '<samp>'],
      correct: 2,
      explanation: 'The <pre> (preformatted) element preserves spaces, tabs, and newlines and renders text in a monospace font.'
    },
    {
      q: 'Best practice for SEO recommends using:',
      options: ['Multiple <h1> tags per page', 'Only one <h1> tag per page', 'No heading tags', 'Only <h2> and <h3>'],
      correct: 1,
      explanation: 'SEO best practice is to have exactly one <h1> per page as the primary heading for search engines.'
    },
  ],

  t8: [ // Text Formatting Tags
    {
      q: 'Which tag makes text bold and conveys strong importance?',
      options: ['<b>', '<strong>', '<em>', '<i>'],
      correct: 1,
      explanation: '<strong> is the semantic tag for strong importance and renders bold; <b> is presentational bold without semantic meaning.'
    },
    {
      q: 'The <em> tag renders text as:',
      options: ['Bold', 'Underlined', 'Italic with emphasis', 'Strikethrough'],
      correct: 2,
      explanation: '<em> marks text with emphasis and renders it in italic by default. It has semantic meaning unlike <i>.'
    },
    {
      q: 'Which HTML tag displays deleted (strikethrough) text?',
      options: ['<del>', '<s>', '<strike>', '<del> or <s>'],
      correct: 3,
      explanation: 'Both <del> (semantically deleted content) and <s> (no longer accurate) render strikethrough text in HTML5.'
    },
    {
      q: 'The <mark> tag highlights text with a:',
      options: ['Bold style', 'Yellow background by default', 'Red color', 'Underline'],
      correct: 1,
      explanation: '<mark> highlights text with a yellow background by default to indicate relevance or importance.'
    },
    {
      q: 'Which tag is used for subscript text (e.g., H₂O)?',
      options: ['<sup>', '<sub>', '<small>', '<span>'],
      correct: 1,
      explanation: '<sub> creates subscript text, positioned below the baseline — useful for chemical formulas.'
    },
    {
      q: 'The <abbr> tag is used to:',
      options: ['Create abbreviations with no tooltip', 'Mark abbreviated terms with an optional full-form title', 'Style short text', 'Create a smaller font'],
      correct: 1,
      explanation: '<abbr title="Full Form">Abbr</abbr> marks an abbreviation or acronym, showing the full form as a tooltip.'
    },
  ],

  t9: [ // Hyperlinks
    {
      q: 'Which attribute of <a> specifies the link destination?',
      options: ['src', 'link', 'href', 'url'],
      correct: 2,
      explanation: 'The href (Hypertext Reference) attribute of the <a> tag specifies the URL the link points to.'
    },
    {
      q: 'To open a link in a new browser tab, use:',
      options: ['target="_self"', 'target="_new"', 'target="_blank"', 'target="_top"'],
      correct: 2,
      explanation: 'target="_blank" opens the linked document in a new browser tab or window.'
    },
    {
      q: 'A relative URL like "about.html" is relative to:',
      options: ['The root of the Internet', 'The current document\'s location', 'The browser\'s home page', 'The server root always'],
      correct: 1,
      explanation: 'Relative URLs are resolved relative to the location of the current HTML document.'
    },
    {
      q: 'Which link creates a mailto: link that opens an email client?',
      options: ['<a href="email:user@example.com">', '<a href="mailto:user@example.com">', '<a href="mail:user@example.com">', '<a href="user@example.com">'],
      correct: 1,
      explanation: 'href="mailto:address" creates a link that opens the user\'s default email client with the To field pre-filled.'
    },
    {
      q: 'An anchor link (#id) within the same page is called a:',
      options: ['External link', 'Bookmark / Fragment link', 'Relative link', 'Canonical link'],
      correct: 1,
      explanation: 'Using href="#sectionId" creates an in-page anchor (bookmark/fragment link) that jumps to the element with that id.'
    },
    {
      q: 'The rel="noopener noreferrer" attribute on a link is used to:',
      options: ['Style the link differently', 'Prevent security vulnerabilities when using target="_blank"', 'Disable the link', 'Track link clicks'],
      correct: 1,
      explanation: 'rel="noopener noreferrer" prevents the new tab from accessing window.opener and hides the referrer, improving security.'
    },
  ],

  t10: [ // Images
    {
      q: 'Which attribute provides alternative text for an image?',
      options: ['title', 'caption', 'alt', 'src'],
      correct: 2,
      explanation: 'The alt attribute provides alternative text for an image, shown when the image cannot be loaded and read by screen readers.'
    },
    {
      q: 'The src attribute of <img> specifies:',
      options: ['The image size', 'The path/URL to the image file', 'The image caption', 'The image format'],
      correct: 1,
      explanation: 'The src (source) attribute in <img src="..."> specifies the path or URL to the image file to display.'
    },
    {
      q: 'Which image format supports transparency (alpha channel)?',
      options: ['JPEG', 'BMP', 'PNG', 'GIF only'],
      correct: 2,
      explanation: 'PNG (Portable Network Graphics) supports full alpha-channel transparency. GIF supports binary transparency only.'
    },
    {
      q: 'The <figure> and <figcaption> elements are used to:',
      options: ['Draw shapes', 'Group an image with its caption semantically', 'Display videos', 'Create image maps'],
      correct: 1,
      explanation: '<figure> wraps self-contained media (like an image) and <figcaption> provides a caption for it.'
    },
    {
      q: 'Which HTML5 element allows serving different image sources for different screen sizes?',
      options: ['<img srcset>', '<source>', '<picture>', 'Both <img srcset> and <picture>'],
      correct: 3,
      explanation: 'Both the srcset/sizes attributes on <img> and the <picture> element allow responsive images for different screen sizes.'
    },
  ],

  t11: [ // Lists
    {
      q: 'Which HTML tag creates an unordered (bulleted) list?',
      options: ['<ol>', '<li>', '<ul>', '<list>'],
      correct: 2,
      explanation: '<ul> creates an unordered list. Each list item is defined with <li>.'
    },
    {
      q: 'An ordered list uses which tag?',
      options: ['<nl>', '<list type="ordered">', '<ul>', '<ol>'],
      correct: 3,
      explanation: '<ol> creates an ordered (numbered) list. Items inside are also marked with <li>.'
    },
    {
      q: 'A definition list in HTML uses which pair of tags for terms and descriptions?',
      options: ['<dt> and <dc>', '<dl> → <dt> and <dd>', '<term> and <def>', '<list> → <item>'],
      correct: 1,
      explanation: '<dl> is the definition list container; <dt> defines the term and <dd> defines the description/definition.'
    },
    {
      q: 'Which CSS property changes the bullet style of an unordered list?',
      options: ['list-style-type', 'bullet-style', 'list-marker', 'ul-style'],
      correct: 0,
      explanation: 'list-style-type controls the marker style (e.g., disc, circle, square) for list items.'
    },
    {
      q: 'Nested lists are created by:',
      options: ['Adding a class="nested" attribute', 'Placing a <ul> or <ol> inside an <li>', 'Using <sublist>', 'Not supported in HTML5'],
      correct: 1,
      explanation: 'To nest a list, place another <ul> or <ol> inside an <li> element of the parent list.'
    },
  ],

  t12: [ // Tables
    {
      q: 'Which HTML tag defines a table row?',
      options: ['<td>', '<th>', '<tr>', '<table>'],
      correct: 2,
      explanation: '<tr> defines a table row. Rows contain either <th> (header cells) or <td> (data cells).'
    },
    {
      q: 'The <th> element differs from <td> because:',
      options: ['It is for table headers and is bold and centered by default', 'It holds table data', 'It creates a table foot', 'It merges cells'],
      correct: 0,
      explanation: '<th> is a table header cell. Browsers render it bold and center-aligned by default.'
    },
    {
      q: 'The colspan attribute is used to:',
      options: ['Span multiple rows', 'Merge a cell across multiple columns', 'Set column width', 'Color a column'],
      correct: 1,
      explanation: 'colspan="n" makes a cell span n columns horizontally. rowspan makes a cell span n rows vertically.'
    },
    {
      q: 'Which element groups the header rows of a table?',
      options: ['<thead>', '<th>', '<header>', '<tgroup>'],
      correct: 0,
      explanation: '<thead> groups the header content of a table. <tbody> groups body rows and <tfoot> groups footer rows.'
    },
    {
      q: 'The <caption> element in a table:',
      options: ['Adds a border', 'Provides a title/caption for the table', 'Merges cells', 'Adds a footnote row'],
      correct: 1,
      explanation: '<caption> specifies a caption (title) for the table, rendered above the table by default.'
    },
    {
      q: 'To merge two cells vertically, you use:',
      options: ['colspan', 'rowspan', 'cellmerge', 'merge'],
      correct: 1,
      explanation: 'rowspan="n" makes a table cell span n rows vertically.'
    },
  ],

  t13: [ // Forms
    {
      q: 'The action attribute of a <form> specifies:',
      options: ['The form style', 'The URL where the form data is sent', 'The input type', 'The submit button label'],
      correct: 1,
      explanation: 'The action attribute defines the URL/server-side script that receives and processes the submitted form data.'
    },
    {
      q: 'Which HTTP method sends form data in the URL query string?',
      options: ['POST', 'PUT', 'GET', 'DELETE'],
      correct: 2,
      explanation: 'GET appends form data as query parameters in the URL (e.g., page.php?name=Rahul). POST sends data in the HTTP body.'
    },
    {
      q: '<input type="radio"> is used for:',
      options: ['Selecting multiple options', 'Selecting one option from a group', 'Uploading files', 'Entering multiline text'],
      correct: 1,
      explanation: 'Radio buttons allow the user to select exactly one option from a set of mutually exclusive choices.'
    },
    {
      q: 'The <textarea> element creates:',
      options: ['A single-line text input', 'A multi-line text input area', 'A dropdown list', 'A file upload button'],
      correct: 1,
      explanation: '<textarea> provides a multi-line plain text editing control.'
    },
    {
      q: 'Which attribute makes a form field mandatory?',
      options: ['validate', 'mandatory', 'required', 'notempty'],
      correct: 2,
      explanation: 'The required attribute prevents form submission if the field is empty, providing built-in HTML5 validation.'
    },
    {
      q: '<label for="id"> associates a label with an input when:',
      options: ['The input has the same class', 'The input has an id matching the for attribute', 'They are siblings', 'The input is required'],
      correct: 1,
      explanation: 'The for attribute of <label> must match the id of the input element to associate them, improving accessibility.'
    },
    {
      q: 'The <select> element creates:',
      options: ['A text input', 'A checkbox group', 'A dropdown/select list', 'A radio button group'],
      correct: 2,
      explanation: '<select> creates a drop-down list. Each option inside is defined with the <option> element.'
    },
    {
      q: 'Which input type is best for entering a password?',
      options: ['type="text"', 'type="secret"', 'type="password"', 'type="hidden"'],
      correct: 2,
      explanation: 'type="password" masks the entered characters, preventing shoulder-surfing.'
    },
  ],

  t14: [ // Multimedia (Audio and Video)
    {
      q: 'Which HTML5 element embeds audio content?',
      options: ['<sound>', '<music>', '<audio>', '<media>'],
      correct: 2,
      explanation: 'The <audio> element is used to embed audio in HTML5. It supports MP3, OGG, and WAV formats.'
    },
    {
      q: 'The controls attribute on <video> or <audio>:',
      options: ['Sets the volume', 'Displays built-in browser playback controls', 'Loops the media', 'Hides the media'],
      correct: 1,
      explanation: 'Adding the controls attribute displays the browser\'s default media controls (play, pause, volume, seek).'
    },
    {
      q: 'The autoplay attribute causes a media element to:',
      options: ['Play automatically when the page loads', 'Play only on click', 'Loop indefinitely', 'Mute the sound'],
      correct: 0,
      explanation: 'autoplay makes the audio/video start playing automatically as soon as it is ready (browsers may restrict this).'
    },
    {
      q: 'Which element within <video>/<audio> specifies multiple source formats for browser compatibility?',
      options: ['<src>', '<file>', '<source>', '<media>'],
      correct: 2,
      explanation: '<source> inside <video> or <audio> lists multiple file formats; the browser picks the first one it can play.'
    },
    {
      q: 'The loop attribute on a video element means:',
      options: ['The video pauses at end', 'The video rewinds and starts again when it ends', 'The video loads slowly', 'The video is silent'],
      correct: 1,
      explanation: 'The loop attribute makes the video restart automatically when it reaches the end.'
    },
  ],

  t15: [ // Iframes
    {
      q: 'What does an <iframe> element do?',
      options: ['Creates an inline frame to embed another HTML page', 'Adds a border to text', 'Inserts an image', 'Defines a frameset'],
      correct: 0,
      explanation: '<iframe> (inline frame) embeds another HTML document or external URL within the current page.'
    },
    {
      q: 'The src attribute of <iframe> specifies:',
      options: ['The iframe\'s CSS style', 'The URL of the page to embed', 'The iframe\'s title', 'The iframe\'s background color'],
      correct: 1,
      explanation: 'src specifies the URL of the document to load inside the iframe.'
    },
    {
      q: 'For accessibility, an iframe should always include:',
      options: ['The frameborder attribute', 'A title attribute describing its content', 'scrolling="no"', 'A hidden class'],
      correct: 1,
      explanation: 'The title attribute on an iframe describes its content to screen readers, improving accessibility.'
    },
    {
      q: 'The sandbox attribute on an <iframe> is used to:',
      options: ['Make the iframe larger', 'Apply restrictions on content to enhance security', 'Set a sand-coloured background', 'Enable JavaScript only'],
      correct: 1,
      explanation: 'sandbox restricts iframe content — preventing form submission, JS execution, etc. — unless specific permissions are granted.'
    },
  ],

  t16: [ // Semantic HTML5 Tags
    {
      q: 'Which semantic element represents the main navigation links?',
      options: ['<menu>', '<navbar>', '<nav>', '<links>'],
      correct: 2,
      explanation: '<nav> is a semantic element that wraps the primary navigation links of a page or section.'
    },
    {
      q: 'The <header> element in HTML5 typically contains:',
      options: ['The footer content', 'Introductory content or navigational aids', 'The main article text', 'Database connections'],
      correct: 1,
      explanation: '<header> represents introductory content — usually the site logo, title, and main navigation.'
    },
    {
      q: 'The <main> element is used to:',
      options: ['Define the page header', 'Wrap the dominant content unique to that page', 'Create a sidebar', 'Embed scripts'],
      correct: 1,
      explanation: '<main> contains the central content of the <body>, unique to that page. There should be only one <main> per document.'
    },
    {
      q: 'Which semantic element represents a sidebar or ancillary content?',
      options: ['<section>', '<aside>', '<extra>', '<sidebar>'],
      correct: 1,
      explanation: '<aside> defines content tangentially related to the main content — typically a sidebar, pull-quote, or related links.'
    },
    {
      q: 'The <footer> element typically contains:',
      options: ['The main heading', 'Copyright, contact info, and related links', 'Navigation menus', 'Hero images'],
      correct: 1,
      explanation: '<footer> holds information about its containing element, like copyright notices, contact details, or related links.'
    },
    {
      q: 'Why is using semantic HTML important?',
      options: ['It makes pages load faster', 'It improves SEO and accessibility without adding CSS', 'It replaces CSS entirely', 'It is only for mobile pages'],
      correct: 1,
      explanation: 'Semantic HTML gives meaning to content — helping search engines index pages better and screen readers navigate them correctly.'
    },
    {
      q: '<section> vs <div>: the main difference is that:',
      options: ['<section> is always full-width', '<section> is a thematic grouping with semantic meaning; <div> is generic', '<div> supports class; <section> does not', 'They are identical'],
      correct: 1,
      explanation: '<section> groups thematically related content (usually with a heading); <div> is a generic, non-semantic container.'
    },
  ],

  /* ── UNIT 2 ─────────────────────────────────────────── */

  c1: [ // Introduction to CSS
    {
      q: 'CSS is used primarily to:',
      options: ['Define page structure', 'Add interactivity', 'Control the presentation and layout of HTML elements', 'Manage databases'],
      correct: 2,
      explanation: 'CSS (Cascading Style Sheets) controls colors, fonts, spacing, layout, and the overall visual appearance of HTML elements.'
    },
    {
      q: 'CSS rules consist of:',
      options: ['Functions and variables', 'A selector and a declaration block', 'Tags and attributes', 'Events and handlers'],
      correct: 1,
      explanation: 'A CSS rule has a selector (what to style) and a declaration block { property: value; } (how to style it).'
    },
    {
      q: 'Which CSS property changes the text color?',
      options: ['font-color', 'text-color', 'color', 'foreground'],
      correct: 2,
      explanation: 'The color property sets the foreground color (text color) of an element.'
    },
    {
      q: '"Cascading" in CSS refers to:',
      options: ['Animations that flow downward', 'The priority rules that determine which styles apply when multiple rules match', 'CSS loading order only', 'The float property'],
      correct: 1,
      explanation: 'Cascading describes how CSS resolves conflicts: specificity, source order, and !important all play a role.'
    },
    {
      q: 'The CSS comment syntax is:',
      options: ['// comment', '<!-- comment -->', '/* comment */', '# comment'],
      correct: 2,
      explanation: 'CSS uses /* ... */ for comments. HTML uses <!-- ... --> and JavaScript uses // or /* */.'
    },
  ],

  c2: [ // Types of CSS
    {
      q: 'Inline CSS is written:',
      options: ['In an external .css file', 'Inside a <style> tag in <head>', 'Directly in the style attribute of an HTML element', 'In the JavaScript file'],
      correct: 2,
      explanation: 'Inline CSS uses the style attribute: <p style="color:red;">. It has the highest specificity among the three types.'
    },
    {
      q: 'Internal CSS is placed:',
      options: ['In an external .css file linked via <link>', 'Inside <style> tags in the <head> section', 'In the HTML element\'s style attribute', 'At the bottom of <body>'],
      correct: 1,
      explanation: 'Internal (embedded) CSS is written inside a <style> element, typically in the <head> of the HTML document.'
    },
    {
      q: 'External CSS is linked to an HTML page using:',
      options: ['<style src="file.css">', '<css href="file.css">', '<link rel="stylesheet" href="file.css">', '<script src="file.css">'],
      correct: 2,
      explanation: '<link rel="stylesheet" href="styles.css"> in the <head> links an external CSS file to the HTML document.'
    },
    {
      q: 'Which type of CSS is easiest to maintain for large projects?',
      options: ['Inline CSS', 'Internal CSS', 'External CSS', 'All are equal'],
      correct: 2,
      explanation: 'External CSS keeps styles in one file, making them easy to update across many pages — essential for large projects.'
    },
    {
      q: 'The order of specificity (lowest to highest) among the three types is:',
      options: ['External < Internal < Inline', 'Inline < External < Internal', 'Internal < External < Inline', 'All have equal specificity'],
      correct: 0,
      explanation: 'Inline styles override internal which override external styles (assuming equal specificity of selectors), so: External < Internal < Inline.'
    },
  ],

  c3: [ // CSS Selectors
    {
      q: 'The CSS selector "#header" targets elements with:',
      options: ['class="header"', 'tag name header', 'id="header"', 'name="header"'],
      correct: 2,
      explanation: '# in CSS selects an element by its id attribute. IDs must be unique within a page.'
    },
    {
      q: 'The CSS selector ".highlight" targets elements with:',
      options: ['id="highlight"', 'class="highlight"', 'name="highlight"', 'type="highlight"'],
      correct: 1,
      explanation: '. (dot) in CSS selects elements by class name. Multiple elements can share the same class.'
    },
    {
      q: 'The universal selector in CSS is:',
      options: ['*', 'all', 'every', 'global'],
      correct: 0,
      explanation: '* (asterisk) is the universal selector; it matches every element in the document.'
    },
    {
      q: 'The descendant selector "div p" selects:',
      options: ['Only <p> that are direct children of <div>', 'All <p> elements anywhere inside a <div>', 'All <div> and <p> elements', '<div> elements inside <p>'],
      correct: 1,
      explanation: 'A space between selectors (div p) selects all <p> elements that are descendants (at any depth) of a <div>.'
    },
    {
      q: 'The :hover pseudo-class applies styles when:',
      options: ['The element is clicked', 'The user hovers the mouse over the element', 'The element is focused', 'The page loads'],
      correct: 1,
      explanation: ':hover applies styles when the user\'s pointer is over the element — used for interactive button/link effects.'
    },
    {
      q: 'The child combinator selector "ul > li" selects:',
      options: ['All <li> descendants of <ul>', 'Only direct child <li> elements of <ul>', '<ul> children only', 'The first <li> only'],
      correct: 1,
      explanation: '> selects only direct children; "ul > li" matches <li> elements that are immediate children of a <ul>.'
    },
    {
      q: 'Which selector targets the first child of its parent?',
      options: [':first-child', ':first-element', ':nth-child(0)', ':first'],
      correct: 0,
      explanation: ':first-child pseudo-class selects an element that is the first child of its parent.'
    },
  ],

  c4: [ // Colors
    {
      q: 'Which CSS function defines a color using Red, Green, and Blue values?',
      options: ['hsl()', 'rgba()', 'rgb()', 'hex()'],
      correct: 2,
      explanation: 'rgb(r, g, b) specifies a color with red, green, and blue values each ranging from 0 to 255.'
    },
    {
      q: 'What does the "a" in rgba() stand for?',
      options: ['Automatic', 'Alignment', 'Alpha (opacity)', 'Animation'],
      correct: 2,
      explanation: 'rgba(r, g, b, a) adds an alpha channel (0 = fully transparent, 1 = fully opaque) to rgb().'
    },
    {
      q: 'A hex color code #ff0000 represents:',
      options: ['Green', 'Blue', 'Red', 'White'],
      correct: 2,
      explanation: '#ff0000 = rgb(255, 0, 0) = full red, no green, no blue.'
    },
    {
      q: 'HSL stands for:',
      options: ['Height, Shadow, Layer', 'Hue, Saturation, Lightness', 'Hue, Size, Luminance', 'High, Standard, Low'],
      correct: 1,
      explanation: 'HSL describes colors using Hue (0-360°), Saturation (0-100%), and Lightness (0-100%).'
    },
    {
      q: 'Which value makes an element fully transparent?',
      options: ['opacity: 1', 'color: transparent', 'opacity: 0', 'visibility: transparent'],
      correct: 2,
      explanation: 'opacity: 0 makes an element completely transparent (invisible), though it still occupies space.'
    },
  ],

  c5: [ // Backgrounds
    {
      q: 'Which CSS property sets the background color of an element?',
      options: ['color', 'bg-color', 'background', 'background-color'],
      correct: 3,
      explanation: 'background-color sets the background color. background is the shorthand that also covers image, repeat, position, size, etc.'
    },
    {
      q: 'background-repeat: no-repeat means:',
      options: ['The image tiles both horizontally and vertically', 'The image is displayed only once, not tiled', 'The image repeats only vertically', 'No background image is shown'],
      correct: 1,
      explanation: 'no-repeat prevents a background image from tiling; it is displayed once in its original or specified position.'
    },
    {
      q: 'The CSS property background-size: cover ensures:',
      options: ['The image is shown at its original size', 'The image covers the entire element, possibly cropping it', 'The image is contained inside the element', 'The image repeats to fill the element'],
      correct: 1,
      explanation: 'cover scales the image to cover the container, maintaining aspect ratio. Parts of the image may be clipped.'
    },
    {
      q: 'background-attachment: fixed makes the background:',
      options: ['Fixed to the element and scrolls with it', 'Fixed to the viewport and does not scroll with the page', 'Hidden when scrolling', 'Repeated on scroll'],
      correct: 1,
      explanation: 'fixed attaches the background to the viewport, creating a parallax-like effect where the page scrolls over the image.'
    },
    {
      q: 'Which CSS function creates a linear gradient background?',
      options: ['gradient()', 'linear-gradient()', 'color-gradient()', 'bg-gradient()'],
      correct: 1,
      explanation: 'linear-gradient(direction, color1, color2, ...) creates a smooth transition between colors along a straight line.'
    },
  ],

  c6: [ // Borders
    {
      q: 'The CSS shorthand "border: 2px solid red" sets:',
      options: ['Width only', 'Width, style, and color in one declaration', 'Color only', 'Style and color only'],
      correct: 1,
      explanation: 'The border shorthand property sets border-width, border-style, and border-color in a single declaration.'
    },
    {
      q: 'Which border-style value creates a dotted border?',
      options: ['dashed', 'solid', 'dotted', 'double'],
      correct: 2,
      explanation: 'border-style: dotted creates a series of round dots around the element.'
    },
    {
      q: 'border-radius: 50% on a square element creates:',
      options: ['A rounded rectangle', 'A circle', 'An oval', 'A triangle'],
      correct: 1,
      explanation: 'Applying border-radius: 50% to an element with equal width and height creates a perfect circle.'
    },
    {
      q: 'The outline property differs from border because:',
      options: ['Outline supports colors but border does not', 'Outline does not affect layout (takes no space)', 'Outline only works on <input>', 'Border cannot have a radius'],
      correct: 1,
      explanation: 'outline does not take up space in the layout (no box model space); it is drawn outside the border without affecting layout.'
    },
    {
      q: 'box-shadow with the value "2px 4px 8px rgba(0,0,0,.3)" sets:',
      options: ['A border', 'A shadow with horizontal offset, vertical offset, blur radius, and color', 'A text shadow', 'An outline'],
      correct: 1,
      explanation: 'box-shadow takes: h-offset v-offset blur-radius spread-radius color. It creates a shadow around the element.'
    },
  ],

  c7: [ // Fonts
    {
      q: 'The CSS property for changing the font typeface is:',
      options: ['font', 'typeface', 'font-family', 'font-name'],
      correct: 2,
      explanation: 'font-family specifies the font(s) for text. You can list fallbacks: font-family: "Arial", sans-serif;'
    },
    {
      q: 'Which value of font-weight makes text bold?',
      options: ['font-weight: 100', 'font-weight: heavy', 'font-weight: bold', 'font-weight: italic'],
      correct: 2,
      explanation: 'font-weight: bold (or 700) makes text bold. Values range from 100 (thin) to 900 (black).'
    },
    {
      q: '@font-face in CSS is used to:',
      options: ['Apply a built-in font', 'Embed a custom font file for use on the web', 'Change face color', 'Animate fonts'],
      correct: 1,
      explanation: '@font-face allows you to define a custom font by specifying the font-family name and the source file URL.'
    },
    {
      q: 'Google Fonts are loaded in HTML using:',
      options: ['<font src>', '<script src>', '<link rel="stylesheet"> pointing to the Google Fonts URL', '<import> tag'],
      correct: 2,
      explanation: 'Google Fonts provides a <link> tag or @import CSS rule to load their hosted font files.'
    },
    {
      q: '"sans-serif" in CSS is an example of:',
      options: ['A specific font name', 'A generic font family', 'A font weight', 'A font format'],
      correct: 1,
      explanation: 'Generic font families (serif, sans-serif, monospace, cursive, fantasy) act as fallbacks when specific fonts are unavailable.'
    },
  ],

  c8: [ // Text Properties
    {
      q: 'The CSS property to align text is:',
      options: ['text-position', 'align', 'text-align', 'horizontal-align'],
      correct: 2,
      explanation: 'text-align (left, right, center, justify) controls the horizontal alignment of text within its container.'
    },
    {
      q: 'text-decoration: none is commonly used to:',
      options: ['Bold text', 'Remove the underline from links', 'Add strikethrough', 'Increase letter spacing'],
      correct: 1,
      explanation: 'text-decoration: none removes all text decorations — most commonly used to remove the underline from <a> tags.'
    },
    {
      q: 'The line-height property controls:',
      options: ['The height of the element', 'The spacing between lines of text', 'The indent of the first line', 'The font size'],
      correct: 1,
      explanation: 'line-height sets the vertical distance between lines of text. A value of 1.6 is often recommended for readability.'
    },
    {
      q: 'text-transform: uppercase converts text to:',
      options: ['Title Case', 'Lowercase', 'ALL CAPS', 'Small Caps'],
      correct: 2,
      explanation: 'text-transform: uppercase renders all characters in uppercase without modifying the HTML.'
    },
    {
      q: 'letter-spacing controls:',
      options: ['Space between words', 'Space between individual characters', 'Line height', 'Text indent'],
      correct: 1,
      explanation: 'letter-spacing adds or removes space between individual characters (tracking) in a block of text.'
    },
  ],

  c9: [ // CSS Box Model
    {
      q: 'The CSS Box Model consists of (from inside out):',
      options: ['Content → Margin → Border → Padding', 'Content → Padding → Border → Margin', 'Padding → Content → Border → Margin', 'Border → Content → Padding → Margin'],
      correct: 1,
      explanation: 'The Box Model layers are: Content → Padding → Border → Margin. Padding is inside the border; margin is outside.'
    },
    {
      q: 'By default, box-sizing is set to:',
      options: ['border-box', 'content-box', 'padding-box', 'margin-box'],
      correct: 1,
      explanation: 'Default box-sizing is content-box: width/height apply only to content. Padding and border are added on top of that size.'
    },
    {
      q: 'With box-sizing: border-box, the width property includes:',
      options: ['Content only', 'Content + Padding', 'Content + Padding + Border', 'Content + Padding + Border + Margin'],
      correct: 2,
      explanation: 'border-box includes padding and border in the element\'s specified width/height, making layout much easier.'
    },
    {
      q: 'The total width of a content-box element with width:200px, padding:10px, border:5px is:',
      options: ['200px', '220px', '230px', '215px'],
      correct: 2,
      explanation: 'Total width = 200 (content) + 10+10 (left+right padding) + 5+5 (left+right border) = 230px.'
    },
    {
      q: 'Which property adds space inside the element (between content and border)?',
      options: ['margin', 'spacing', 'padding', 'gap'],
      correct: 2,
      explanation: 'padding adds internal space between the content area and the border. margin adds external space outside the border.'
    },
  ],

  c10: [ // Margin and Padding
    {
      q: 'margin: auto is commonly used to:',
      options: ['Set margin to browser default', 'Center a block element horizontally', 'Remove all margins', 'Add margin only to top and bottom'],
      correct: 1,
      explanation: 'Setting margin: auto (or margin-left/right: auto) on a block element with a defined width centers it horizontally.'
    },
    {
      q: 'The shorthand "margin: 10px 20px" sets:',
      options: ['Top-Right: 10px, Bottom-Left: 20px', 'Top-Bottom: 10px, Left-Right: 20px', 'All sides to 10px and 20px alternately', 'Top: 10px, Right: 20px, Bottom: 0, Left: 0'],
      correct: 1,
      explanation: '2-value shorthand: first value = top & bottom, second value = left & right.'
    },
    {
      q: 'Margin collapse occurs when:',
      options: ['Two margins overlap and the larger one wins', 'Margin is set to negative', 'Padding and margin mix', 'Border-box is used'],
      correct: 0,
      explanation: 'Vertical margins between adjacent block elements collapse: the resulting margin equals the largest of the two, not their sum.'
    },
    {
      q: 'padding: 10px 20px 15px means:',
      options: ['Top:10, Right-Left:20, Bottom:15', 'All sides: 10, 20, 15 cycling', 'Top:10, Right:20, Bottom:15, Left:20', 'Left-Right: 10, 20, 15'],
      correct: 2,
      explanation: '3-value shorthand: Top=10px, Left&Right=20px, Bottom=15px. The missing left takes the right value.'
    },
  ],

  c11: [ // Display Properties
    {
      q: 'An element with display: block:',
      options: ['Sits inline with other elements', 'Starts on a new line and takes full width', 'Is hidden', 'Has no width'],
      correct: 1,
      explanation: 'Block elements (div, p, h1 etc.) start on a new line and stretch to fill the full width of their container.'
    },
    {
      q: 'display: inline-block allows an element to:',
      options: ['Float left', 'Be inline but accept width and height', 'Take full width', 'Disappear from layout'],
      correct: 1,
      explanation: 'inline-block elements flow inline like text but accept width, height, margin, and padding on all sides.'
    },
    {
      q: 'display: none vs visibility: hidden — the difference is:',
      options: ['No difference', 'display:none removes the element from layout; visibility:hidden hides it but it still occupies space', 'visibility:hidden removes it from layout', 'Both remove the element from layout'],
      correct: 1,
      explanation: 'display:none removes the element completely from the document flow. visibility:hidden hides it visually but keeps the space.'
    },
    {
      q: 'display: flex turns an element into:',
      options: ['A block container with float layout', 'A flex container enabling the Flexbox layout model', 'An inline element', 'A grid container'],
      correct: 1,
      explanation: 'display:flex makes an element a flex container. Its direct children become flex items arranged by Flexbox rules.'
    },
  ],

  c12: [ // Positioning Techniques
    {
      q: 'An element with position: relative moves:',
      options: ['Relative to the viewport', 'Relative to its normal position in the document flow', 'Relative to the nearest positioned ancestor', 'Out of the document flow completely'],
      correct: 1,
      explanation: 'position:relative moves an element relative to where it would normally appear, and it still occupies its original space.'
    },
    {
      q: 'position: absolute positions an element:',
      options: ['Fixed to the browser window', 'Relative to the nearest positioned (non-static) ancestor', 'Relative to its normal flow position', 'Centered automatically'],
      correct: 1,
      explanation: 'absolute removes the element from the flow and positions it relative to the nearest ancestor with position other than static.'
    },
    {
      q: 'position: fixed places an element:',
      options: ['Relative to its parent', 'Fixed relative to the browser viewport — it doesn\'t scroll', 'In the normal document flow', 'Absolute to the <body>'],
      correct: 1,
      explanation: 'fixed elements stay in the same screen position as the user scrolls — used for sticky headers, floating buttons, etc.'
    },
    {
      q: 'The z-index property controls:',
      options: ['Zoom level of the element', 'The horizontal offset', 'The stacking order of positioned elements on the z-axis', 'Element transparency'],
      correct: 2,
      explanation: 'z-index determines which element appears on top when elements overlap. Higher z-index = appears in front.'
    },
    {
      q: 'position: sticky acts like:',
      options: ['Absolute until page load', 'Relative until it hits a scroll threshold, then fixed', 'Always fixed to viewport', 'Static with z-index applied'],
      correct: 1,
      explanation: 'sticky behaves like relative until the element reaches a specified scroll position, then it sticks like fixed.'
    },
  ],

  c13: [ // Flexbox
    {
      q: 'The main axis in Flexbox is determined by:',
      options: ['The height of the container', 'The flex-direction property (default: row)', 'The align-items property', 'The justify-content property'],
      correct: 1,
      explanation: 'flex-direction defines the main axis. Default is row (horizontal). Changing to column makes the main axis vertical.'
    },
    {
      q: 'justify-content in Flexbox aligns flex items along:',
      options: ['The cross axis', 'The main axis', 'Both axes', 'The z-axis'],
      correct: 1,
      explanation: 'justify-content distributes space along the main axis (e.g., flex-start, flex-end, center, space-between, space-around).'
    },
    {
      q: 'align-items in Flexbox aligns flex items along:',
      options: ['The main axis', 'The cross axis (perpendicular to main axis)', 'Both axes', 'The z-axis'],
      correct: 1,
      explanation: 'align-items aligns flex items along the cross axis (e.g., stretch, center, flex-start, flex-end, baseline).'
    },
    {
      q: 'flex-wrap: wrap allows flex items to:',
      options: ['Shrink indefinitely', 'Wrap onto multiple lines when they overflow', 'Expand to fill one line', 'Hide overflowing items'],
      correct: 1,
      explanation: 'By default flex-wrap is nowrap (items stay on one line). wrap allows items to wrap to the next line when needed.'
    },
    {
      q: 'The flex: 1 shorthand means:',
      options: ['flex-grow: 0, flex-shrink: 1, flex-basis: auto', 'flex-grow: 1, flex-shrink: 1, flex-basis: 0', 'Width is 1px', 'The item is first in order'],
      correct: 1,
      explanation: 'flex: 1 is shorthand for flex-grow:1 flex-shrink:1 flex-basis:0, making items grow equally to fill the container.'
    },
    {
      q: 'To center an item both horizontally and vertically with Flexbox:',
      options: ['Use margin: auto on each item', 'Set justify-content: center AND align-items: center on the container', 'Use position:absolute', 'Use float:center'],
      correct: 1,
      explanation: 'Setting both justify-content: center and align-items: center on a flex container perfectly centers its children.'
    },
  ],

  c14: [ // CSS Grid
    {
      q: 'display: grid turns an element into:',
      options: ['A flex container', 'A two-dimensional grid container', 'A table', 'A block element only'],
      correct: 1,
      explanation: 'display:grid enables the CSS Grid layout, allowing two-dimensional (rows AND columns) layout control.'
    },
    {
      q: 'grid-template-columns: repeat(3, 1fr) creates:',
      options: ['3 equal-width columns', 'A 3-row grid', '3 columns each 1px wide', 'One column 3fr wide'],
      correct: 0,
      explanation: 'repeat(3, 1fr) creates 3 columns each taking 1 fraction of the available space — so three equal-width columns.'
    },
    {
      q: 'The gap property in CSS Grid controls:',
      options: ['The border of grid cells', 'The space between rows and/or columns', 'The padding inside grid items', 'The grid\'s outer margin'],
      correct: 1,
      explanation: 'gap (formerly grid-gap) sets the gutter space between rows and columns in a grid or flex container.'
    },
    {
      q: 'grid-column: 1 / 3 means a grid item spans:',
      options: ['From column 1 to column 3 (2 columns)', 'Only column 1 and 3', 'The first 3 columns', 'Column 1 only with 3px gap'],
      correct: 0,
      explanation: 'grid-column: start / end uses line numbers. 1 / 3 means from grid line 1 to grid line 3, spanning 2 columns.'
    },
    {
      q: 'The fr unit in CSS Grid stands for:',
      options: ['Fractional units of the available space', 'Front relative units', 'Frame ratio', 'Fixed reference'],
      correct: 0,
      explanation: 'fr is a fractional unit that distributes available space proportionally among columns/rows that use it.'
    },
  ],

  c15: [ // Media Queries
    {
      q: 'Media queries in CSS are used to:',
      options: ['Query a database', 'Apply different styles based on device characteristics (screen size, etc.)', 'Load images dynamically', 'Handle media file formats'],
      correct: 1,
      explanation: 'Media queries apply CSS rules conditionally based on device properties like viewport width, resolution, or orientation.'
    },
    {
      q: 'The correct syntax for a media query targeting screens ≤ 768px is:',
      options: ['@media (max-width: 768px) { }', '@media screen < 768px { }', '@responsive (768px) { }', 'media-query(768px) { }'],
      correct: 0,
      explanation: '@media (max-width: 768px) { } applies the enclosed styles only on viewports up to 768px wide.'
    },
    {
      q: 'A "mobile-first" CSS approach uses:',
      options: ['max-width media queries', 'min-width media queries', 'Only desktop styles', 'JavaScript to detect devices'],
      correct: 1,
      explanation: 'Mobile-first means writing base styles for small screens and using min-width queries to progressively enhance for larger screens.'
    },
    {
      q: 'Which keyword in a media query targets print stylesheets?',
      options: ['@media paper', '@media print', '@media file', '@media output'],
      correct: 1,
      explanation: '@media print { } applies styles only when the user prints the page or uses print preview.'
    },
    {
      q: 'The "and" keyword in media queries:',
      options: ['Combines two feature conditions that must both be true', 'Acts as OR between conditions', 'Selects specific devices', 'Ignores one condition'],
      correct: 0,
      explanation: '@media (min-width: 600px) and (max-width: 900px) matches viewports between 600px and 900px (both conditions must be true).'
    },
  ],

  c16: [ // Responsive Web Design
    {
      q: 'The viewport meta tag <meta name="viewport" content="width=device-width, initial-scale=1"> is used to:',
      options: ['Set the background color', 'Configure how the page scales on mobile devices', 'Link a stylesheet', 'Add the page title'],
      correct: 1,
      explanation: 'This meta tag tells the browser to set the viewport width to the device width and initial zoom to 1, enabling proper mobile rendering.'
    },
    {
      q: 'Responsive Web Design was coined by:',
      options: ['Tim Berners-Lee', 'Ethan Marcotte', 'Jeffrey Zeldman', 'Eric Meyer'],
      correct: 1,
      explanation: 'Ethan Marcotte coined the term "Responsive Web Design" in his 2010 A List Apart article.'
    },
    {
      q: 'The three core components of Responsive Web Design are:',
      options: ['HTML, CSS, JavaScript', 'Grid, Flexbox, Media Queries', 'Fluid grids, Flexible images, Media Queries', 'Bootstrap, Sass, Less'],
      correct: 2,
      explanation: 'RWD\'s three pillars: fluid grids (proportional layouts), flexible images (scale within containers), and media queries (conditional styles).'
    },
    {
      q: 'The CSS unit "vw" stands for:',
      options: ['Vertical Width', 'Viewport Width (1vw = 1% of viewport width)', 'Variable Width', 'Vector Width'],
      correct: 1,
      explanation: '1vw equals 1% of the viewport width. Similarly, 1vh = 1% of viewport height.'
    },
    {
      q: 'max-width: 100% on an <img> ensures:',
      options: ['The image is always 100px wide', 'The image never exceeds its container width (fluid image)', 'The image is hidden on mobile', 'The image stretches to full screen'],
      correct: 1,
      explanation: 'max-width: 100% prevents images from overflowing their container — a fundamental responsive image technique.'
    },
  ],

  c17: [ // Transitions
    {
      q: 'The CSS transition property enables:',
      options: ['Keyframe animations', 'Smooth changes from one CSS state to another over time', 'JavaScript event handling', '3D transforms'],
      correct: 1,
      explanation: 'CSS transitions let you smoothly animate a change in a CSS property value (e.g., color on hover) over a specified duration.'
    },
    {
      q: 'transition: all 0.3s ease means:',
      options: ['All properties animate over 3 seconds linearly', 'All properties animate over 0.3 seconds with ease timing', 'Only opacity transitions over 0.3s', 'No transition applied'],
      correct: 1,
      explanation: 'all = apply to all properties, 0.3s = duration, ease = timing function (slow start, fast middle, slow end).'
    },
    {
      q: 'The transition-timing-function value "linear" means:',
      options: ['The animation accelerates then decelerates', 'The animation moves at a constant speed throughout', 'The animation bounces at the end', 'The animation delays before starting'],
      correct: 1,
      explanation: 'linear applies constant speed throughout the transition. ease, ease-in, ease-out, and cubic-bezier offer other timing curves.'
    },
    {
      q: 'transition-delay sets:',
      options: ['The duration of the transition', 'The time before the transition starts', 'The speed curve', 'The property to animate'],
      correct: 1,
      explanation: 'transition-delay specifies a wait time before the transition begins after the triggering event.'
    },
  ],

  c18: [ // Animations
    {
      q: '@keyframes in CSS is used to:',
      options: ['Define a function in JavaScript', 'Define the sequence of steps in a CSS animation', 'Create a media query', 'Import an animation library'],
      correct: 1,
      explanation: '@keyframes defines the animation\'s intermediate steps (from/to or percentage-based) that the browser interpolates.'
    },
    {
      q: 'animation-iteration-count: infinite means:',
      options: ['The animation plays once', 'The animation plays 3 times', 'The animation repeats forever', 'The animation never starts'],
      correct: 2,
      explanation: 'infinite makes the animation loop continuously without stopping.'
    },
    {
      q: 'animation-fill-mode: forwards keeps:',
      options: ['The animation looping', 'The element\'s styles as defined in the last keyframe after the animation ends', 'The element invisible until the animation starts', 'The element in its first keyframe state before starting'],
      correct: 1,
      explanation: 'forwards retains the computed styles from the last keyframe after the animation completes, preventing a snap-back.'
    },
    {
      q: 'The animation shorthand "spin 2s linear infinite" specifies:',
      options: ['Name, timing-function, duration, iteration-count', 'Name, duration, timing-function, iteration-count', 'Duration, name, timing-function, iteration-count', 'Name, delay, timing-function, iteration-count'],
      correct: 1,
      explanation: 'CSS animation shorthand order: name | duration | timing-function | delay | iteration-count | direction | fill-mode | play-state.'
    },
    {
      q: 'animation-direction: alternate makes the animation:',
      options: ['Play in reverse every time', 'Play forward on odd cycles and backward on even cycles', 'Play from 50% onwards', 'Skip every other cycle'],
      correct: 1,
      explanation: 'alternate plays the animation forward on odd iterations and backward on even iterations, creating a ping-pong effect.'
    },
    { q: 'Which CSS property is used to change the colour of text?', options: ['font-color', 'text-color', 'background-color', 'color'], correct: 3, explanation: 'The color property sets the foreground text color of an element.' },
    { q: 'In the CSS box model, the correct order from the inside to the outside is', options: ['content, border, padding, margin', 'margin, border, padding, content', 'content, padding, border, margin', 'padding, content, margin, border'], correct: 2, explanation: 'From inside out, the CSS box model layers are content, padding, border, and margin.' },
    { q: 'An element with position: absolute is positioned relative to', options: ['its previous sibling', "the browser's status bar", 'its nearest positioned ancestor', 'its own text content'], correct: 2, explanation: 'An absolutely positioned element is positioned relative to its nearest ancestor with a position other than static (or the initial containing block).' },
    { q: 'Which declaration turns an element into a flex container?', options: ['flex: container;', 'display: flex;', 'position: flex;', 'float: flex;'], correct: 1, explanation: 'Setting display: flex; turns an element into a flex container.' },
    { q: 'Which selector has the highest specificity?', options: ['#box', 'p', '.box', 'div p'], correct: 0, explanation: 'An ID selector (#box) has specificity (1,0,0), which is higher than class (.box) or element selectors (p, div p).' },
    { q: 'Two block divs are stacked with no padding or border. The first has margin-bottom: 30px and the second has margin-top: 20px. The vertical gap between them is', options: ['30px', '50px', '20px', '10px'], correct: 0, explanation: 'Adjacent vertical margins collapse to the larger of the two margins, so max(30px, 20px) = 30px.' },
    { q: 'An element with position: sticky behaves like', options: ['a relative element until a scroll threshold is reached, then like a fixed element', 'a fixed element at all times', 'an absolute element relative to the document', 'a static element that ignores top and left'], correct: 0, explanation: 'position: sticky toggles between relative and fixed positioning depending on the scroll threshold (top/left/etc.).' },
    { q: 'What is the specificity of the selector .menu li, written as (id, class, element)?', options: ['(1, 0, 1)', '(0, 2, 0)', '(0, 1, 1)', '(0, 0, 2)'], correct: 2, explanation: '.menu is 1 class selector and li is 1 element selector, giving specificity (0, 1, 1).' },
    { q: 'A flex container is 600px wide and has three items, each with flex: 1. The width of each item is', options: ['100px', '300px', '200px', '600px'], correct: 2, explanation: 'With equal flex: 1 on 3 items, 600px is divided equally: 600 / 3 = 200px each.' },
    { q: 'A flex container is 300px wide with two items: A { flex: 1; } and B { flex: 2; }. The width of B is', options: ['100px', '150px', '200px', '250px'], correct: 2, explanation: 'Total flex grow parts = 1 + 2 = 3. Item B gets 2/3 of 300px = 200px.' },
    { q: 'Which CSS property is used to define the columns of a grid container?', options: ['grid-columns-width', 'column-template', 'grid-template-columns', 'grid-auto-flow'], correct: 2, explanation: 'grid-template-columns defines the number and sizes of columns in a CSS Grid container.' },
    { q: 'A grid container is 400px wide with grid-template-columns: 100px 1fr; and no gap. The width of the second column is', options: ['100px', '200px', '400px', '300px'], correct: 3, explanation: '1fr takes the remaining free space after the 100px column: 400px - 100px = 300px.' },
    { q: '.p { position: relative; width: 300px; height: 200px; }\n.c { position: absolute; top: 10px; left: 20px; }\nThe child .c is placed at (left, top) from the top-left corner of .p as', options: ['(10px, 20px)', '(0px, 0px)', '(280px, 190px)', '(20px, 10px)'], correct: 3, explanation: 'left: 20px sets horizontal offset (x = 20px) and top: 10px sets vertical offset (y = 10px), so (20px, 10px).' },
    { q: 'An element has width: 200px; padding: 20px; and no border (default box-sizing). The total width it occupies is', options: ['240px', '200px', '220px', '260px'], correct: 0, explanation: 'Under default content-box, total width = width (200px) + left padding (20px) + right padding (20px) = 240px.' },
  ],

  /* ── CORE ESSENTIALS (HTML & CSS IMPORTANT MCQs) ── */
  custom_core: [
    {
        "q": "Which tag is used to associate a text label with a form control?",
        "options": [
            "<input>",
            "<label>",
            "<form>",
            "<caption>"
        ],
        "correct": 1,
        "explanation": "The <label> tag associates a text label with a form control."
    },
    {
        "q": "Which semantic tag is commonly used for copyright information or closing details at the bottom of a page or section?",
        "options": [
            "<header>",
            "<section>",
            "<footer>",
            "<aside>"
        ],
        "correct": 2,
        "explanation": "The <footer> tag is commonly used for copyright information and closing details."
    },
    {
        "q": "Which value of flex-direction lays flex items vertically from top to bottom?",
        "options": [
            "row",
            "column",
            "vertical",
            "column-reverse"
        ],
        "correct": 1,
        "explanation": "The column value arranges flex items vertically from top to bottom."
    },
    {
        "q": "Which CSS property controls the space between grid rows and columns?",
        "options": [
            "margin",
            "padding",
            "gap",
            "spacing"
        ],
        "correct": 2,
        "explanation": "The gap property controls the space between rows and columns in CSS Grid."
    },
    {
        "q": "Which tag provides a caption or title for an HTML table?",
        "options": [
            "<title>",
            "<caption>",
            "<thead>",
            "<label>"
        ],
        "correct": 1,
        "explanation": "The <caption> tag defines a caption or title for an HTML table."
    },
    {
        "q": "Which HTML attribute opens a link in a new browsing context when set to '_blank'?",
        "options": [
            "href",
            "target",
            "rel",
            "open"
        ],
        "correct": 1,
        "explanation": "The target attribute with the value '_blank' opens a link in a new browsing context."
    },
    {
        "q": "Which CSS pseudo-class applies styles when the pointer is over an element?",
        "options": [
            ":active",
            ":focus",
            ":hover",
            ":visited"
        ],
        "correct": 2,
        "explanation": "The :hover pseudo-class applies styles when the pointer is positioned over an element."
    },
    {
        "q": "Which HTML tag is used to include JavaScript in a page?",
        "options": [
            "<javascript>",
            "<js>",
            "<script>",
            "<code>"
        ],
        "correct": 2,
        "explanation": "The <script> tag is used to include or execute JavaScript in an HTML page."
    },
    {
        "q": "What is the purpose of the viewport meta tag commonly used for responsive pages?",
        "options": [
            "To change the page title",
            "To control the viewport's size and scaling",
            "To add animations",
            "To load JavaScript"
        ],
        "correct": 1,
        "explanation": "The viewport meta tag controls the viewport size and scaling, helping pages display properly on different devices."
    },
    {
        "q": "Which HTML attribute is used to give an element a unique identifier for CSS or JavaScript?",
        "options": [
            "class",
            "name",
            "id",
            "key"
        ],
        "correct": 2,
        "explanation": "The id attribute gives an HTML element a unique identifier that can be targeted by CSS or JavaScript."
    },
    {
        "q": "Which property is used to round the corners of a box?",
        "options": [
            "corner-radius",
            "border-radius",
            "box-radius",
            "radius"
        ],
        "correct": 1,
        "explanation": "The border-radius property is used to create rounded corners."
    },
    {
        "q": "Which value of display hides an element and removes it from normal layout flow?",
        "options": [
            "hidden",
            "invisible",
            "none",
            "remove"
        ],
        "correct": 2,
        "explanation": "display: none hides the element and removes it from the normal layout flow."
    },
    {
        "q": "What is the default value of the CSS position property?",
        "options": [
            "relative",
            "absolute",
            "fixed",
            "static"
        ],
        "correct": 3,
        "explanation": "The default value of the CSS position property is static."
    },
    {
        "q": "What does box-sizing: border-box do?",
        "options": [
            "Excludes padding from the width",
            "Includes padding and border within the specified width and height",
            "Removes the border",
            "Doubles the element width"
        ],
        "correct": 1,
        "explanation": "border-box includes the element\u2019s padding and border within its specified width and height."
    },
    {
        "q": "What is a key principle of responsive web design?",
        "options": [
            "Use only fixed-width layouts",
            "Design pages to adapt to different screen sizes",
            "Avoid media queries",
            "Use only desktop layouts"
        ],
        "correct": 1,
        "explanation": "Responsive web design allows a webpage to adapt to different screen sizes and devices."
    },
    {
        "q": "Which CSS property names the keyframes animation to apply?",
        "options": [
            "animation-name",
            "keyframe-name",
            "animation-key",
            "keyframes"
        ],
        "correct": 0,
        "explanation": "The animation-name property specifies the name of the keyframes animation to apply."
    },
    {
        "q": "Which property controls the time taken by a CSS transition?",
        "options": [
            "transition-speed",
            "transition-delay",
            "transition-duration",
            "transition-time"
        ],
        "correct": 2,
        "explanation": "The transition-duration property specifies how long a transition takes to complete."
    },
    {
        "q": "Which unit is relative to the root element's font size?",
        "options": [
            "em",
            "%",
            "rem",
            "px"
        ],
        "correct": 2,
        "explanation": "The rem unit is relative to the font size of the root HTML element."
    },
    {
        "q": "What is the purpose of a media query?",
        "options": [
            "To add JavaScript",
            "To apply CSS based on device or viewport conditions",
            "To create HTML elements",
            "To load images"
        ],
        "correct": 1,
        "explanation": "Media queries apply CSS rules based on conditions such as screen width, height, or device characteristics."
    },
    {
        "q": "Which CSS layout system is particularly suited to two-dimensional rows and columns?",
        "options": [
            "Flexbox",
            "Grid",
            "Float",
            "Inline-block"
        ],
        "correct": 1,
        "explanation": "CSS Grid is designed for two-dimensional layouts using rows and columns."
    },
    {
        "q": "Which CSS layout system is designed for arranging items in rows or columns along one dimension at a time?",
        "options": [
            "CSS Grid",
            "Flexbox",
            "Table Layout",
            "Positioning"
        ],
        "correct": 1,
        "explanation": "Flexbox is a one-dimensional layout system for arranging items in a row or a column."
    },
    {
        "q": "What is the output effect of this CSS? p { display: none; }",
        "options": [
            "The paragraph becomes transparent",
            "The paragraph becomes bold",
            "The paragraph is hidden and removed from layout",
            "The paragraph moves to the top"
        ],
        "correct": 2,
        "explanation": "display: none hides the paragraph and removes it from the normal document layout."
    },
    {
        "q": "What is the content width? .box { width: 200px; padding: 10px; border: 2px solid; box-sizing: border-box; }",
        "options": [
            "200px",
            "180px",
            "176px",
            "224px"
        ],
        "correct": 2,
        "explanation": "With border-box, the total width is 200px. Content width is 200 - 20px padding - 4px border = 176px."
    },
    {
        "q": "Which property creates space outside an element's border?",
        "options": [
            "padding",
            "margin",
            "border-spacing",
            "gap"
        ],
        "correct": 1,
        "explanation": "The margin property creates space outside an element\u2019s border."
    },
    {
        "q": "In the CSS box model, what lies between the content and the border?",
        "options": [
            "Margin",
            "Padding",
            "Width",
            "Outline"
        ],
        "correct": 1,
        "explanation": "Padding is the space between an element\u2019s content and its border."
    },
    { q: 'Which HTML tag is used to create a hyperlink?', options: ['<link>', '<a>', '<href>', '<url>'], correct: 1, explanation: 'The <a> (anchor) tag creates hyperlinks using the href attribute.' },
    { q: 'Which attribute of the <img> tag provides alternate text for an image?', options: ['src', 'title', 'href', 'alt'], correct: 3, explanation: 'The alt attribute specifies alternate text if the image cannot be displayed and helps screen readers.' },
    { q: 'The for attribute of a <label> element must match which attribute of the form control?', options: ['id', 'name', 'class', 'value'], correct: 0, explanation: 'The for attribute of <label> binds to the form control whose id attribute has the matching value.' },
    { q: 'Which input type is used to hide the characters typed by the user?', options: ['type="hidden"', 'type="text"', 'type="secret"', 'type="password"'], correct: 3, explanation: 'type="password" masks typed characters for sensitive inputs like passwords.' },
    { q: 'What does colspan="2" on a <td> element do?', options: ['The cell spans two rows', 'The table gets two columns', 'The cell is repeated twice', 'The cell spans two columns'], correct: 3, explanation: 'colspan="2" merges/spans a table cell horizontally across two columns.' },
    { q: 'A GET form has these two inputs and the user types the shown values:\n<input name="q" value="html">\n<input name="page" value="2">\nOn submit, the query string sent is', options: ['?q=html,page=2', '?html&2', '?q=2&page=html', '?q=html&page=2'], correct: 3, explanation: 'GET forms serialize inputs as name=value pairs joined by & after ?, producing ?q=html&page=2.' }
],

  /* ── UNIT 3 ─ JavaScript Programming Fundamentals ─────────────────────── */

  js1: [ // Introduction to JavaScript, Syntax, Variables, Data Types
    { q: 'JavaScript is primarily used for:', options: ['Styling web pages', 'Structuring web pages', 'Adding interactivity to web pages', 'Managing databases'], correct: 2, explanation: 'JavaScript adds interactivity, dynamic behavior, and logic to web pages in the browser.' },
    { q: 'JavaScript was created by:', options: ['Brendan Eich', 'Tim Berners-Lee', 'James Gosling', 'Guido van Rossum'], correct: 0, explanation: 'Brendan Eich created JavaScript in 1995 while working at Netscape.' },
    { q: 'JavaScript code is included in HTML using which tag?', options: ['<js>', '<code>', '<script>', '<javascript>'], correct: 2, explanation: 'The <script> tag is used to embed or reference JavaScript code in an HTML page.' },
    { q: 'Which of the following is NOT a JavaScript data type?', options: ['String', 'Boolean', 'Float', 'Number'], correct: 2, explanation: 'JavaScript does not have a separate Float type. All numbers (integers and decimals) use the Number type.' },
    { q: 'JavaScript is a ________ language.', options: ['Compiled', 'Interpreted', 'Assembly', 'Machine'], correct: 1, explanation: 'JavaScript is an interpreted language executed by the browser\'s JavaScript engine without prior compilation.' },
    { q: 'Which company maintains the ECMAScript standard?', options: ['Mozilla', 'Google', 'ECMA International', 'W3C'], correct: 2, explanation: 'ECMAScript is maintained by ECMA International. JavaScript implements the ECMAScript specification.' },
    { q: 'JavaScript can run:', options: ['Only in browsers', 'Only on servers', 'Both in browsers and on servers (Node.js)', 'Only on Windows'], correct: 2, explanation: 'JavaScript runs in browsers and also on the server side via Node.js, making it a full-stack language.' },
    { q: 'Which of the following is a valid way to add a comment in JavaScript?', options: ['<!-- comment -->', '# comment', '// comment', '** comment **'], correct: 2, explanation: 'Single-line comments in JavaScript use //. Multi-line comments use /* ... */.' },
    { q: 'JavaScript is case-sensitive. What does this mean?', options: ['Variables cannot have capital letters', 'variable and myVariable are different identifiers', 'Only keywords must be lowercase', 'Numbers cannot be used in variable names'], correct: 1, explanation: 'JavaScript is case-sensitive, so variable and Variable and VARIABLE are three distinct identifiers.' },
    { q: 'Which of the following correctly links an external JavaScript file?', options: ['<script href="app.js">', '<script src="app.js"></script>', '<js src="app.js">', '<link rel="script" href="app.js">'], correct: 1, explanation: '<script src="filename.js"></script> correctly links an external JavaScript file.' },
    { q: 'Which keyword declares a block-scoped variable in modern JavaScript?', options: ['var', 'let', 'dim', 'int'], correct: 1, explanation: 'let declares a block-scoped variable (ES6+). var is function-scoped, and const is block-scoped but constant.' },
    { q: 'What is the value of an uninitialized variable in JavaScript?', options: ['null', '0', 'undefined', 'NaN'], correct: 2, explanation: 'A variable declared but not assigned a value holds the value undefined.' },
    { q: 'Which keyword is used to declare a constant in JavaScript?', options: ['final', 'const', 'static', 'fixed'], correct: 1, explanation: 'const (ES6+) declares a block-scoped constant whose value cannot be reassigned.' },
    { q: 'Which of the following is a valid variable name in JavaScript?', options: ['2myVar', 'my-var', '_myVar', 'my var'], correct: 2, explanation: 'Variable names must start with a letter, underscore (_), or dollar sign ($). _myVar is valid.' },
    { q: 'What happens when you re-declare a var variable?', options: ['Error', 'The variable is deleted', 'The re-declaration is silently ignored', 'A new variable is created'], correct: 2, explanation: 'var allows re-declaration of the same variable without throwing an error; the value is simply overwritten.' },
    { q: 'let and const differ from var in that they are:', options: ['Function-scoped', 'Block-scoped', 'Global-scoped', 'Module-scoped'], correct: 1, explanation: 'let and const are block-scoped, meaning they are only accessible within the {} block they are declared in.' },
    { q: 'Variable hoisting in JavaScript means:', options: ['Variables are moved to the bottom of scope', 'Variable declarations are moved to the top of their scope', 'Variables are deleted after use', 'Variables are copied into memory'], correct: 1, explanation: 'Hoisting moves variable (and function) declarations to the top of their scope before execution begins.' },
    { q: 'Which of the following cannot be reassigned after declaration?', options: ['var', 'let', 'const', 'All can be reassigned'], correct: 2, explanation: 'const variables cannot be reassigned after their initial declaration, though object properties can still be mutated.' },
    { q: 'What is the scope of a variable declared with var inside a function?', options: ['Block scope', 'Global scope', 'Function scope', 'Module scope'], correct: 2, explanation: 'var is function-scoped. It is accessible anywhere within the function in which it is declared.' },
    { q: 'Which statement about let is correct?', options: ['let allows re-declaration in the same scope', 'let is function-scoped', 'let cannot be updated', 'let is block-scoped and cannot be re-declared in the same scope'], correct: 3, explanation: 'let is block-scoped and does not allow re-declaration in the same scope, but allows updates (reassignment).' },
    { q: 'Which of the following is a primitive data type in JavaScript?', options: ['Object', 'Array', 'Function', 'String'], correct: 3, explanation: 'Primitive types in JavaScript: String, Number, Boolean, undefined, null, Symbol, and BigInt.' },
    { q: 'typeof null returns:', options: ['"null"', '"undefined"', '"object"', '"string"'], correct: 2, explanation: 'typeof null === "object" is a known JavaScript quirk/bug kept for backward compatibility.' },
    { q: 'What does NaN stand for?', options: ['Not an Number', 'Not a Number', 'Null and Nothing', 'Not a Null'], correct: 1, explanation: 'NaN stands for "Not a Number" and represents an invalid or unrepresentable numeric result.' },
    { q: 'Which of the following is falsy in JavaScript?', options: ['"false"', '1', '[]', '0'], correct: 3, explanation: 'Falsy values in JS: false, 0, "" (empty string), null, undefined, NaN. 0 is falsy; "false" and [] are truthy.' },
    { q: 'What is the result of typeof "hello"?', options: ['"text"', '"string"', '"char"', '"word"'], correct: 1, explanation: 'typeof "hello" returns "string". The typeof operator returns a string describing the type of its operand.' },
    { q: 'JavaScript strings can be enclosed in:', options: ['Only double quotes', 'Only single quotes', 'Both single and double quotes and backticks', 'Only backticks'], correct: 2, explanation: 'JS strings can use single quotes, double quotes, or template literals (backticks).' },
    { q: 'What is the result of: 5 + "3"?', options: ['"53"', '8', '53', 'Error'], correct: 0, explanation: 'When + is used with a number and a string, JS converts the number to a string and concatenates: "53".' },
    { q: 'What does Boolean(0) return?', options: ['true', 'false', '0', 'undefined'], correct: 1, explanation: 'Boolean(0) returns false because 0 is a falsy value in JavaScript.' },
    { q: 'Which data type represents a unique and immutable value used as an object key?', options: ['String', 'Number', 'Symbol', 'BigInt'], correct: 2, explanation: 'Symbol (ES6) creates a unique, immutable primitive often used as object property keys to avoid name collisions.' },
    { q: 'What is the result of: typeof undefined?', options: ['"null"', '"void"', '"undefined"', '"object"'], correct: 2, explanation: 'typeof undefined returns the string "undefined".' },
  ],

  js2: [ // Operators, Input/Output, Conditionals, Loops, Functions, Scope
    { q: 'What does the === operator check?', options: ['Value only', 'Type only', 'Value and type', 'Reference equality'], correct: 2, explanation: '=== (strict equality) checks both value and type without type coercion. == checks value with type coercion.' },
    { q: 'What is the result of: 10 % 3?', options: ['3', '1', '0.33', '10'], correct: 1, explanation: 'The % (modulo) operator returns the remainder of division. 10 / 3 = 3 remainder 1, so 10 % 3 = 1.' },
    { q: 'Which operator is used for exponentiation in ES6?', options: ['^', '**', 'pow', 'exp'], correct: 1, explanation: 'The ** operator (ES2016) performs exponentiation. 2 ** 3 = 8.' },
    { q: 'What does the logical AND (&&) operator return?', options: ['Always true or false', 'The first falsy value or the last value if all are truthy', 'Always the boolean true', 'Always the left operand'], correct: 1, explanation: '&& returns the first falsy value encountered, or the last value if all operands are truthy.' },
    { q: 'What is the result of: !true?', options: ['true', 'false', '1', '0'], correct: 1, explanation: 'The ! (logical NOT) operator negates a boolean. !true is false.' },
    { q: 'The ternary operator in JavaScript uses which syntax?', options: ['condition ? value1 : value2', 'condition ?? value1 : value2', 'if(condition) value1 else value2', 'condition -> value1 : value2'], correct: 0, explanation: 'condition ? valueIfTrue : valueIfFalse is the ternary (conditional) operator - a compact if-else.' },
    { q: 'What does x++ mean?', options: ['Increment x by 1 before using it', 'Decrement x by 1', 'Increment x by 1 after using it in expression', 'Multiply x by 2'], correct: 2, explanation: 'x++ is the postfix increment operator: it uses the current value of x, then increments x by 1.' },
    { q: 'What is the result of: "5" == 5?', options: ['false', 'true', 'Error', 'undefined'], correct: 1, explanation: '== performs type coercion. "5" is coerced to 5, so "5" == 5 is true. === would return false.' },
    { q: 'Which operator checks if a property exists in an object?', options: ['has', 'includes', 'in', 'of'], correct: 2, explanation: 'The in operator returns true if the specified property exists in an object: "name" in obj.' },
    { q: 'What does the nullish coalescing operator (??) do?', options: ['Returns left side if truthy', 'Returns right side if left is null or undefined', 'Returns the larger value', 'Throws an error if null'], correct: 1, explanation: 'x ?? y returns x if x is not null or undefined; otherwise returns y. Unlike ||, it only checks null/undefined.' },
    { q: 'Which method displays an alert dialog box?', options: ['console.log()', 'alert()', 'prompt()', 'confirm()'], correct: 1, explanation: 'alert() displays a dialog with a message and an OK button.' },
    { q: 'Which method is used to take input from the user in a dialog box?', options: ['input()', 'confirm()', 'prompt()', 'alert()'], correct: 2, explanation: 'prompt() shows a dialog with an input field and returns the user input as a string (or null if cancelled).' },
    { q: 'console.log() is used to:', options: ['Display content on the webpage', 'Show an alert dialog', 'Print to the browser developer console', 'Write to a file'], correct: 2, explanation: 'console.log() prints messages to the browser developer console, useful for debugging.' },
    { q: 'Which method displays a dialog with OK and Cancel buttons?', options: ['alert()', 'prompt()', 'confirm()', 'dialog()'], correct: 2, explanation: 'confirm() shows a dialog with OK and Cancel buttons. It returns true if OK is clicked, false otherwise.' },
    { q: 'What does prompt() return if the user clicks Cancel?', options: ['undefined', 'false', 'null', '"cancel"'], correct: 2, explanation: 'If the user clicks Cancel on a prompt() dialog, it returns null.' },
    { q: 'Which statement is used to execute code based on a condition?', options: ['for', 'while', 'if', 'switch'], correct: 2, explanation: 'The if statement executes a block of code only if the specified condition evaluates to true.' },
    { q: 'What is the purpose of else if?', options: ['To run code unconditionally', 'To check another condition if the previous if was false', 'To end an if block', 'To loop a condition'], correct: 1, explanation: 'else if allows checking multiple conditions sequentially. It runs only if all previous conditions were false.' },
    { q: 'Which statement is best for checking multiple fixed values of a single variable?', options: ['if-else', 'switch', 'while', 'try-catch'], correct: 1, explanation: 'switch is ideal for comparing a variable against multiple fixed values, making code cleaner than multiple if-else.' },
    { q: 'What is the purpose of break in a switch statement?', options: ['Exit the entire program', 'Skip to the next case', 'Exit the switch block after a matching case', 'Start a new loop'], correct: 2, explanation: 'break prevents fall-through in a switch statement - without it, execution continues into the next case.' },
    { q: 'Which loop always executes its body at least once?', options: ['for', 'while', 'do-while', 'for-of'], correct: 2, explanation: 'The do-while loop executes the body first, then checks the condition, guaranteeing at least one execution.' },
    { q: 'What does the break statement do in a loop?', options: ['Skips the current iteration', 'Exits the loop immediately', 'Pauses the loop', 'Restarts the loop'], correct: 1, explanation: 'break immediately terminates the loop and control jumps to the statement after the loop.' },
    { q: 'What does the continue statement do in a loop?', options: ['Exits the loop', 'Pauses execution', 'Skips the rest of the current iteration and continues with the next', 'Restarts the loop from the beginning'], correct: 2, explanation: 'continue skips the remaining code in the current iteration and jumps back to the loop condition/increment.' },
    { q: 'What is the output of: for (let i = 0; i < 3; i++) { console.log(i); }?', options: ['0 1 2', '1 2 3', '0 1 2 3', '1 2'], correct: 0, explanation: 'The loop runs for i = 0, 1, 2 (stops when i reaches 3). It prints 0, 1, 2.' },
    { q: 'Which loop is used to iterate over the values of an iterable (array, string)?', options: ['for-in', 'for-of', 'while', 'do-while'], correct: 1, explanation: 'for...of (ES6) iterates over iterable values: arrays, strings, Maps, Sets, etc.' },
    { q: 'Which loop iterates over the enumerable property keys of an object?', options: ['for-of', 'for-in', 'while', 'forEach'], correct: 1, explanation: 'for...in iterates over the enumerable property keys (names) of an object.' },
    { q: 'Which keyword is used to define a traditional function in JavaScript?', options: ['def', 'func', 'function', 'method'], correct: 2, explanation: 'The function keyword declares a named function: function myFunc() { }.' },
    { q: 'What does the return statement do?', options: ['Pauses the function', 'Loops back to the start', 'Exits the function and optionally returns a value', 'Declares a variable'], correct: 2, explanation: 'return exits the function immediately and optionally sends a value back to the caller.' },
    { q: 'A function that calls itself is called:', options: ['A loop', 'A recursive function', 'A callback', 'An anonymous function'], correct: 1, explanation: 'Recursion is when a function calls itself. It must have a base case to prevent infinite recursion.' },
    { q: 'What is an anonymous function?', options: ['A function with no parameters', 'A function without a name', 'A function that returns nothing', 'A function called only once'], correct: 1, explanation: 'An anonymous function has no name: const greet = function() { }. Often used as callbacks.' },
    { q: 'What is a closure in JavaScript?', options: ['A function that has no parameters', 'An error handling technique', 'A function that retains access to its outer scope even after the outer function returns', 'A type of loop'], correct: 2, explanation: 'A closure is a function that closes over its surrounding scope, remembering variables from the outer function.' },
    { q: 'Variables declared with var inside a block are:', options: ['Block-scoped', 'Function-scoped (accessible outside the block)', 'Global by default', 'Read-only'], correct: 1, explanation: 'var ignores block scope ({}). It is function-scoped, so it leaks out of if/for blocks into the containing function.' },
    { q: 'A variable declared inside a function is called:', options: ['Global variable', 'Local variable', 'Static variable', 'Public variable'], correct: 1, explanation: 'Variables declared inside a function are local variables - they are only accessible within that function.' },
    { q: 'What does "scope chain" mean in JavaScript?', options: ['The order in which loops execute', 'The sequence JavaScript searches for a variable from local scope outward to global scope', 'The order CSS rules apply', 'A type of linked list'], correct: 1, explanation: 'When a variable is not found in the current scope, JS walks up the scope chain to outer scopes until found or not.' },
    { q: 'Lexical scope in JavaScript means:', options: ['Scope is determined at runtime', 'Scope is determined by where the function is defined in the code', 'All variables are global', 'Scope changes with each function call'], correct: 1, explanation: 'Lexical (static) scope: a function scope is determined by where it is written in the source code, not where called.' },
    { q: 'What is a default parameter in a function?', options: ['A parameter that must always be provided', 'A parameter with a fallback value if no argument is passed', 'The first parameter of every function', 'A parameter of type string'], correct: 1, explanation: 'Default parameters (ES6): function greet(name = "World") { } use "World" if name is not provided.' },
    { q: 'Which of the following is a higher-order function?', options: ['A function that returns a number', 'A function that takes another function as argument or returns one', 'A function declared at the top', 'A function with more than 3 parameters'], correct: 1, explanation: 'Higher-order functions accept functions as arguments or return them. Examples: map, filter, reduce.' },
    { q: 'What does IIFE stand for?', options: ['Immediately Invoked Function Expression', 'Internal Inline Function Execution', 'Iterated Inline Function Expression', 'Immediately Initialized Function Entity'], correct: 0, explanation: 'IIFE = Immediately Invoked Function Expression: (function() { })() - runs as soon as it is defined.' },
    { q: 'Function declarations are hoisted. This means:', options: ['They run after the page loads', 'They can be called before they are defined in code', 'They are deleted after use', 'They cannot be used in loops'], correct: 1, explanation: 'Function declarations are fully hoisted, so you can call them before their position in the source code.' },
    { q: 'What is variable shadowing?', options: ['Hiding a variable using visibility: hidden', 'An inner scope variable with the same name as an outer scope variable, overriding the outer one locally', 'Copying a variable value', 'Deleting a global variable'], correct: 1, explanation: 'Shadowing occurs when an inner scope declares a variable with the same name as an outer scope variable, locally hiding it.' },
    { q: 'The window object in browsers represents:', options: ['The HTML document', 'The global scope / global object in browser JS', 'The CSS stylesheet', 'A specific browser window size'], correct: 1, explanation: 'In browsers, window is the global object. Global variables and functions become properties of window.' },
    { q: 'What is the purpose of a loop in programming?', options: ['To define functions', 'To repeat a block of code multiple times', 'To create variables', 'To handle errors'], correct: 1, explanation: 'Loops repeat a block of code as long as a specified condition is true, automating repetitive tasks.' },
    { q: 'Which of the following is an infinite loop?', options: ['for (let i=0; i<10; i++)', 'while (false) {}', 'do { } while (false)', 'for (;;) {}'], correct: 3, explanation: 'for (;;) has no condition and no termination - it runs forever unless broken with break.' },
    { q: 'What is the purpose of the else clause?', options: ['To run code unconditionally', 'To execute code when the if condition is false', 'To loop the if block', 'To throw an error'], correct: 1, explanation: 'The else block executes when the if condition evaluates to false, providing an alternative code path.' },
    { q: 'Which of these avoids polluting the global scope?', options: ['Using var everywhere', 'Wrapping code in a function or module', 'Declaring all variables at the top', 'Using window.variable'], correct: 1, explanation: 'Wrapping code in functions, IIFEs, or ES6 modules contains variables in local scope, avoiding global pollution.' },
    { q: 'What is the Temporal Dead Zone (TDZ) for let/const?', options: ['The time after the variable is deleted', 'The period between entering a scope and the declaration where accessing it throws ReferenceError', 'The time before the page loads', 'A browser security feature'], correct: 1, explanation: 'TDZ is the time between entering a block scope and the let/const declaration. Accessing variables in TDZ throws ReferenceError.' },
    { q: 'What type of loop is: while (true) { }?', options: ['Finite loop', 'Infinite loop', 'Conditional loop', 'Dead loop'], correct: 1, explanation: 'while (true) creates an infinite loop that never ends unless a break statement exits it.' },
    { q: 'Which console method is used to display errors?', options: ['console.log()', 'console.error()', 'console.warn()', 'console.info()'], correct: 1, explanation: 'console.error() outputs an error message, typically shown in red in the browser console.' },
    { q: 'Which console method displays a warning?', options: ['console.log()', 'console.error()', 'console.warn()', 'console.debug()'], correct: 2, explanation: 'console.warn() outputs a warning message, typically shown in yellow in the browser console.' },
    { q: 'To set the text content of an HTML element using JavaScript, you use:', options: ['element.text', 'element.value', 'element.textContent', 'element.html'], correct: 2, explanation: 'element.textContent sets or gets the text content of an element, without parsing HTML.' },
    { q: 'innerHTML differs from textContent in that:', options: ['innerHTML is faster', 'innerHTML parses and renders HTML tags inside the string', 'textContent parses HTML tags', 'They are identical'], correct: 1, explanation: 'innerHTML parses the string as HTML. textContent treats everything as plain text, preventing HTML injection.' },
    { q: 'Which keyword declares a block-scoped variable that cannot be reassigned?', options: ['var', 'const', 'let', 'static'], correct: 1, explanation: 'const declares a block-scoped binding whose value cannot be reassigned.' },
    { q: 'What is the output of console.log(typeof "hello"); ?', options: ['string', 'object', 'text', 'undefined'], correct: 0, explanation: 'typeof "hello" returns the string "string".' },
    { q: 'What is the output of console.log("5" + 3); ?', options: ['8', '35', 'NaN', '53'], correct: 3, explanation: 'With +, a string operand triggers string concatenation, so "5" + 3 evaluates to "53".' },
    { q: 'What is the output of console.log("5" * 2); ?', options: ['52', '55', '10', 'NaN'], correct: 2, explanation: 'The * operator converts the string "5" to number 5 and multiplies by 2, giving 10.' },
    { q: 'What is the output of console.log(5 == "5", 5 === "5"); ?', options: ['true true', 'true false', 'false true', 'false false'], correct: 1, explanation: '== performs type coercion (true), whereas === checks strict value and type equality (false).' },
    { q: 'Which of the following is a falsy value in JavaScript?', options: ['"hello"', '0', '1', '[] (an empty array)'], correct: 1, explanation: '0 is falsy in JavaScript; non-empty strings, non-zero numbers, and empty arrays [] are truthy.' },
    { q: 'In JavaScript, a closure is', options: ['a function with no return statement', 'a function that remembers variables from its outer scope', 'a block that closes the browser window', 'a method that can be called only once'], correct: 1, explanation: 'A closure is a function bundled with references to its lexical/outer scope variables.' },
    { q: 'What is the output?\nconsole.log(x);\nvar x = 5;', options: ['undefined', '5', 'ReferenceError', 'null'], correct: 0, explanation: 'var declarations are hoisted and initialized with undefined before assignment, so console.log(x) prints undefined.' },
    { q: 'What is the output?\nif (true) { var a = 1; let b = 2; }\nconsole.log(a);', options: ['2', 'undefined', 'ReferenceError', '1'], correct: 3, explanation: 'var is function/global-scoped (not block-scoped), so a is accessible outside the if block and prints 1.' },
  ],

  /* ── UNIT 4 ─ JavaScript for Interactive Web Development ──────────────── */

  js3: [ // Arrays, Strings, Objects, DOM Manipulation
    { q: 'Which method adds one or more elements to the end of an array?', options: ['push()', 'pop()', 'shift()', 'unshift()'], correct: 0, explanation: 'push() adds elements to the end of an array and returns the new length.' },
    { q: 'Which method removes the last element from an array?', options: ['push()', 'pop()', 'shift()', 'splice()'], correct: 1, explanation: 'pop() removes and returns the last element from an array.' },
    { q: 'Which array method removes the first element?', options: ['pop()', 'shift()', 'unshift()', 'slice()'], correct: 1, explanation: 'shift() removes and returns the first element of an array, shifting remaining elements down.' },
    { q: 'Array.map() returns:', options: ['A filtered array', 'A new array with results of calling a function on every element', 'The index of a found element', 'A boolean'], correct: 1, explanation: 'map() creates a new array by calling the callback function on each element of the original array.' },
    { q: 'Which method returns a new array with elements passing a test?', options: ['map()', 'reduce()', 'filter()', 'find()'], correct: 2, explanation: 'filter() creates a new array with all elements that pass the callback test (return true).' },
    { q: 'Array.find() returns:', options: ['All matching elements', 'The index of the first matching element', 'The first element that satisfies the test', 'A boolean'], correct: 2, explanation: 'find() returns the first element that satisfies the callback, or undefined if none found.' },
    { q: 'What does Array.reduce() do?', options: ['Reduces the array length by 1', 'Accumulates array values into a single result', 'Removes duplicates', 'Sorts the array'], correct: 1, explanation: 'reduce() applies a reducer function to each element, accumulating a single result (sum, object, etc.).' },
    { q: 'Which method joins all array elements into a string?', options: ['concat()', 'join()', 'toString()', 'stringify()'], correct: 1, explanation: 'join() concatenates all elements into a string with a specified separator.' },
    { q: 'Array.splice() is used to:', options: ['Create a copy', 'Extract a portion without modifying original', 'Add/remove elements at a specific index (modifies original)', 'Sort the array'], correct: 2, explanation: 'splice(start, deleteCount, ...items) modifies the original array by removing and/or inserting elements.' },
    { q: 'Array.slice() is used to:', options: ['Modify the original array', 'Return a shallow copy of a portion without modifying original', 'Sort elements', 'Find an element'], correct: 1, explanation: 'slice(start, end) returns a new array with elements from start to end (exclusive), without changing the original.' },
    { q: 'Which method converts a string to uppercase?', options: ['toUpper()', 'toUpperCase()', 'upper()', 'capitalize()'], correct: 1, explanation: 'toUpperCase() returns a new string with all characters converted to uppercase.' },
    { q: 'String.trim() is used to:', options: ['Remove all spaces', 'Remove whitespace from both ends of a string', 'Split the string', 'Reverse the string'], correct: 1, explanation: 'trim() removes leading and trailing whitespace (spaces, tabs, newlines) from a string.' },
    { q: 'Which method splits a string into an array by a separator?', options: ['join()', 'slice()', 'split()', 'separate()'], correct: 2, explanation: 'split(separator) splits a string into an array of substrings at each occurrence of the separator.' },
    { q: 'Which method checks if a string includes a specific substring?', options: ['indexOf()', 'contains()', 'includes()', 'has()'], correct: 2, explanation: 'includes() returns true if the string contains the specified substring, false otherwise.' },
    { q: 'String.indexOf() returns:', options: ['A boolean', 'The first index of the substring, or -1 if not found', 'The last index', 'All indices'], correct: 1, explanation: 'indexOf() returns the first index at which the substring is found, or -1 if it is not present.' },
    { q: 'Template literals use which syntax?', options: ['Single quotes with ${}', 'Double quotes with #{}', 'Backticks with ${}', 'Backticks with #{}'], correct: 2, explanation: 'Template literals use backticks and allow embedded expressions with ${expression}.' },
    { q: 'Which property returns the number of characters in a string?', options: ['size', 'count', 'length', 'chars'], correct: 2, explanation: 'The length property returns the number of UTF-16 code units (characters) in the string.' },
    { q: 'How do you access a property of an object using dot notation?', options: ['object[property]', 'object->property', 'object.property', 'object::property'], correct: 2, explanation: 'Dot notation: object.property is the most common way to access object properties.' },
    { q: 'Which method returns an array of an object own enumerable property names?', options: ['Object.values()', 'Object.keys()', 'Object.entries()', 'Object.properties()'], correct: 1, explanation: 'Object.keys(obj) returns an array of the object own enumerable property names (keys).' },
    { q: 'Object.values() returns:', options: ['An array of property names', 'An array of property values', 'An array of [key, value] pairs', 'The number of properties'], correct: 1, explanation: 'Object.values(obj) returns an array of the object own enumerable property values.' },
    { q: 'What is object destructuring?', options: ['Deleting an object', 'Extracting properties into separate variables', 'Converting object to array', 'Copying an object'], correct: 1, explanation: 'Destructuring: const { name, age } = person; extracts properties directly into named variables.' },
    { q: 'The spread operator (...) on an object:', options: ['Deletes properties', 'Copies all enumerable properties into a new object', 'Converts object to string', 'Loops over properties'], correct: 1, explanation: 'const copy = { ...original } creates a shallow copy. Used to merge objects: { ...obj1, ...obj2 }.' },
    { q: 'JSON.stringify() converts:', options: ['JSON string to object', 'JavaScript value to JSON string', 'Array to object', 'Object to array'], correct: 1, explanation: 'JSON.stringify() serializes a JS value (object, array, primitive) into a JSON formatted string.' },
    { q: 'JSON.parse() converts:', options: ['Object to JSON string', 'JSON string to JavaScript object', 'Array to string', 'String to number'], correct: 1, explanation: 'JSON.parse() deserializes a JSON string back into a JavaScript object or value.' },
    { q: 'DOM stands for:', options: ['Document Object Model', 'Data Object Management', 'Display Output Module', 'Dynamic Object Mapping'], correct: 0, explanation: 'The DOM (Document Object Model) is a programming interface representing the page as a tree of objects.' },
    { q: 'Which method returns the first element matching a CSS selector?', options: ['getElementById()', 'querySelector()', 'querySelectorAll()', 'getElement()'], correct: 1, explanation: 'querySelector(selector) returns the first DOM element that matches the CSS selector string.' },
    { q: 'Which method returns ALL elements matching a CSS selector?', options: ['querySelector()', 'querySelectorAll()', 'getElementsByClass()', 'getElements()'], correct: 1, explanation: 'querySelectorAll() returns a NodeList of all elements matching the CSS selector.' },
    { q: 'Which method creates a new HTML element?', options: ['document.newElement()', 'document.createElement()', 'document.addElement()', 'document.buildElement()'], correct: 1, explanation: 'document.createElement(tagName) creates a new element node with the specified tag name.' },
    { q: 'Which method adds a child element to a parent element?', options: ['parent.addChild()', 'parent.append(child)', 'parent.insert(child)', 'parent.push(child)'], correct: 1, explanation: 'parent.append(child) or parent.appendChild(child) adds a node as the last child of the parent.' },
    { q: 'Which property sets or gets the HTML content of an element?', options: ['element.text', 'element.content', 'element.innerHTML', 'element.html'], correct: 2, explanation: 'innerHTML gets or sets the HTML markup contained within the element, parsing HTML tags.' },
    { q: 'Which method removes an element from the DOM?', options: ['element.delete()', 'element.remove()', 'element.destroy()', 'element.clear()'], correct: 1, explanation: 'element.remove() removes the element from the DOM tree directly.' },
    { q: 'classList.add() is used to:', options: ['Remove a class', 'Toggle a class', 'Add a CSS class to an element', 'Check if class exists'], correct: 2, explanation: 'element.classList.add("className") adds the specified CSS class to the element class list.' },
    { q: 'Which method is used to get or set an attribute of a DOM element?', options: ['element.attr()', 'element.attribute()', 'element.getAttribute()', 'element.getAttr()'], correct: 2, explanation: 'getAttribute(name) retrieves the value of a named attribute. setAttribute(name, value) sets it.' },
    { q: 'document.getElementById() returns:', options: ['An array of elements', 'The first element with the matching id', 'All elements with the matching id', 'null always'], correct: 1, explanation: 'getElementById() returns the single element with the specified id, or null if not found.' },
    { q: 'String.substring(2, 5) returns characters at indices:', options: ['2, 3, 4, 5', '2, 3, 4', '3, 4, 5', '2, 5'], correct: 1, explanation: 'substring(start, end) returns characters from start index up to (not including) end index: indices 2, 3, 4.' },
    { q: 'Which method replaces part of a string?', options: ['swap()', 'change()', 'replace()', 'modify()'], correct: 2, explanation: 'replace(searchValue, newValue) replaces the first occurrence. replaceAll() replaces all occurrences.' },
    { q: 'this keyword inside a regular function refers to:', options: ['The function itself', 'The window/global object (or undefined in strict mode)', 'The parent object always', 'The called function parameters'], correct: 1, explanation: 'In regular functions, this refers to the calling context. In browser global context it is window; in strict mode, undefined.' },
    { q: 'Which method creates a new object with a specified prototype?', options: ['Object.create()', 'Object.new()', 'Object.assign()', 'Object.build()'], correct: 0, explanation: 'Object.create(proto) creates a new object using the given object as the prototype of the new object.' },
    { q: 'What is a constructor function?', options: ['A function that always returns undefined', 'A function used with new to create object instances', 'A function called at page load', 'A function inside an array'], correct: 1, explanation: 'Constructor functions (called with new) create object instances. By convention they start with a capital letter.' },
    { q: 'Array.findIndex() returns:', options: ['The first element found', 'The index of the first element satisfying the test', 'A boolean', 'All indices'], correct: 1, explanation: 'findIndex() returns the index of the first element that satisfies the callback, or -1 if not found.' },
    { q: 'Which array method checks if at least one element passes a test?', options: ['every()', 'some()', 'includes()', 'find()'], correct: 1, explanation: 'some() returns true if at least one element passes the callback test.' },
    { q: 'Which array method checks if ALL elements pass a test?', options: ['some()', 'every()', 'all()', 'check()'], correct: 1, explanation: 'every() returns true only if all elements pass the callback test.' },
    { q: 'Array.includes() checks:', options: ['If index exists', 'If a specific value exists in the array', 'The array length', 'If array is sorted'], correct: 1, explanation: 'includes(value) returns true if the array contains the specified value.' },
    { q: 'Array.sort() by default sorts elements as:', options: ['Numbers in ascending order', 'Unicode code point order (lexicographic)', 'Insertion order', 'Randomly'], correct: 1, explanation: 'By default, sort() converts elements to strings and sorts them by Unicode code points - not numerically.' },
    { q: 'Array.reverse() modifies:', options: ['A copy of the array', 'The original array in place', 'Only the first half', 'Nothing - it returns a new array'], correct: 1, explanation: 'reverse() reverses the array in place and returns the reference to the same array.' },
    { q: 'Array.flat() is used to:', options: ['Flatten nested arrays into a single array', 'Sort elements flat', 'Convert array to object', 'Remove duplicates'], correct: 0, explanation: 'flat(depth) creates a new array with sub-arrays flattened up to the specified depth.' },
    { q: 'Array.from() can be used to:', options: ['Create an array from an iterable or array-like object', 'Copy an object to array', 'Sort an array', 'Create multidimensional arrays'], correct: 0, explanation: 'Array.from(iterable) creates a new array from an iterable (string, NodeList, Set, Map, etc.).' },
    { q: 'String.startsWith() returns:', options: ['The first character', 'true if the string starts with the specified substring', 'The index of the prefix', 'A new string'], correct: 1, explanation: 'startsWith(prefix) returns true if the string begins with the specified prefix string.' },
    { q: 'String.endsWith() checks:', options: ['If string ends with specific characters', 'The last character only', 'The string length', 'If string is empty'], correct: 0, explanation: 'endsWith(suffix) returns true if the string ends with the specified suffix.' },
    { q: 'String.padStart() is used to:', options: ['Trim the beginning', 'Pad the beginning of a string with another string to reach a target length', 'Add spaces at end', 'Reverse the string'], correct: 1, explanation: 'padStart(targetLength, padString) adds padding to the start of a string until it reaches targetLength.' },
  ],

  js4: [ // Event Handling, Form Validation, Error Handling, Debugging, Browser Storage
    { q: 'Which method attaches an event listener to an element?', options: ['element.on()', 'element.addEvent()', 'element.addEventListener()', 'element.listen()'], correct: 2, explanation: 'addEventListener(event, callback) attaches an event listener without overwriting existing ones.' },
    { q: 'What is an event in JavaScript?', options: ['A CSS animation', 'An action or occurrence (click, keypress, load) the browser can detect', 'A type of variable', 'A loop iteration'], correct: 1, explanation: 'Events are signals that something has happened (user interaction, page load, timer) that JS can respond to.' },
    { q: 'The click event fires when:', options: ['The page loads', 'An element is hovered', 'A mouse click occurs on an element', 'A key is pressed'], correct: 2, explanation: 'The click event fires when the user clicks (or presses Enter on a focused) element.' },
    { q: 'event.preventDefault() is used to:', options: ['Stop the event from bubbling', 'Prevent the default browser behavior for an event', 'Remove the event listener', 'Log the event'], correct: 1, explanation: 'preventDefault() cancels the default action associated with the event (e.g., prevents form submission or link navigation).' },
    { q: 'Event bubbling means:', options: ['Events fire at the same time everywhere', 'An event on a child element propagates upward through the DOM tree', 'Events are hidden from parent elements', 'Only parent elements receive events'], correct: 1, explanation: 'Event bubbling: an event fired on a child propagates up through ancestor elements unless stopPropagation() is called.' },
    { q: 'event.stopPropagation() prevents:', options: ['The default action', 'Event from reaching parent elements', 'Event from firing at all', 'Multiple listeners on one element'], correct: 1, explanation: 'stopPropagation() stops the event from bubbling (or capturing) further up (or down) the DOM tree.' },
    { q: 'Which event fires when a form is submitted?', options: ['click', 'submit', 'change', 'input'], correct: 1, explanation: 'The submit event fires on a <form> element when the user submits the form.' },
    { q: 'Which event fires when the value of an input changes and the element loses focus?', options: ['input', 'keydown', 'change', 'blur'], correct: 2, explanation: 'The change event fires when the element value has changed and it loses focus (for text inputs).' },
    { q: 'Event delegation means:', options: ['Removing event listeners', 'Attaching one event listener to a parent to handle events from its children', 'Creating multiple listeners for one event', 'Listening only to global events'], correct: 1, explanation: 'Event delegation uses bubbling to attach one listener on a parent, which handles events from many children efficiently.' },
    { q: 'The DOMContentLoaded event fires when:', options: ['All images and stylesheets load', 'Only the HTML has fully parsed (before CSS/images)', 'The user scrolls', 'JavaScript runs'], correct: 1, explanation: 'DOMContentLoaded fires when the HTML is fully parsed. The load event fires after all resources are loaded.' },
    { q: 'Which HTML attribute makes an input field required?', options: ['validate', 'mandatory', 'required', 'nonempty'], correct: 2, explanation: 'The required attribute prevents form submission if the field is empty, using built-in HTML5 validation.' },
    { q: 'Which JavaScript property checks if a form element passes its validation constraints?', options: ['element.valid', 'element.checkValidity()', 'element.validate()', 'element.isValid'], correct: 1, explanation: 'checkValidity() returns true if the element satisfies all constraints, false otherwise.' },
    { q: 'Regular expressions in JS are created with:', options: ['new Regex()', '/pattern/flags', 'regex(pattern)', 'pattern.regex()'], correct: 1, explanation: 'Regex literals use /pattern/flags. You can also use new RegExp("pattern", "flags").' },
    { q: 'Which method tests if a string matches a regular expression?', options: ['match()', 'test()', 'search()', 'find()'], correct: 1, explanation: 'regex.test(string) returns true if the pattern matches the string, otherwise false.' },
    { q: 'Which HTML5 input type validates email format automatically?', options: ['type="text"', 'type="mail"', 'type="email"', 'type="address"'], correct: 2, explanation: 'type="email" validates that the input contains a properly formatted email address.' },
    { q: 'Which event is best for real-time input validation as the user types?', options: ['submit', 'change', 'blur', 'input'], correct: 3, explanation: 'The input event fires immediately on every keystroke, allowing real-time validation feedback.' },
    { q: 'Which HTML attribute specifies the minimum number of characters required?', options: ['min', 'minvalue', 'minlength', 'minchar'], correct: 2, explanation: 'minlength specifies the minimum number of characters required in a text, password, or similar input.' },
    { q: 'setCustomValidity() is used to:', options: ['Clear the form', 'Set a custom validation error message on a form field', 'Set the field value', 'Disable the field'], correct: 1, explanation: 'setCustomValidity("message") sets a custom error message shown during form validation. Pass "" to clear.' },
    { q: 'Which CSS pseudo-class styles an input that fails validation?', options: [':invalid', ':error', ':wrong', ':fail'], correct: 0, explanation: ':invalid matches form elements whose value fails validation constraints (required, pattern, type, etc.).' },
    { q: 'Which statement is used to handle errors in JavaScript?', options: ['try-catch', 'if-error', 'handle-catch', 'check-catch'], correct: 0, explanation: 'try-catch wraps code that might throw an error. The catch block handles the error if one occurs.' },
    { q: 'The finally block in try-catch-finally:', options: ['Runs only if no error occurs', 'Runs only if an error occurs', 'Runs always, regardless of error', 'Runs before the try block'], correct: 2, explanation: 'finally always executes after try and catch, whether or not an error was thrown - used for cleanup.' },
    { q: 'Which statement throws a custom error?', options: ['error new Error()', 'throw new Error("message")', 'raise Error("message")', 'catch new Error()'], correct: 1, explanation: 'throw new Error("message") creates and throws an Error object, stopping normal execution.' },
    { q: 'Which built-in error type is thrown when accessing undefined properties?', options: ['SyntaxError', 'TypeError', 'RangeError', 'ReferenceError'], correct: 1, explanation: 'TypeError is thrown when an operation is performed on the wrong type, like calling a non-function or accessing property of undefined.' },
    { q: 'ReferenceError is thrown when:', options: ['Dividing by zero', 'Using an undeclared variable', 'Array index is out of bounds', 'Invalid JSON is parsed'], correct: 1, explanation: 'ReferenceError is thrown when you try to access a variable that has not been declared.' },
    { q: 'Which error is thrown for invalid syntax?', options: ['TypeError', 'ReferenceError', 'SyntaxError', 'ParseError'], correct: 2, explanation: 'SyntaxError is thrown when the JS engine encounters code that violates language grammar rules.' },
    { q: 'Which property of an Error object contains the error description?', options: ['error.type', 'error.text', 'error.message', 'error.description'], correct: 2, explanation: 'error.message contains the human-readable description of the error.' },
    { q: 'Which browser tool is used to debug JavaScript?', options: ['CSS Inspector', 'Developer Tools / DevTools', 'Network Tab only', 'Source panel only'], correct: 1, explanation: 'Browser Developer Tools (F12) includes Sources, Console, Network, and Elements panels for comprehensive debugging.' },
    { q: 'The debugger; statement in JavaScript:', options: ['Logs a message', 'Stops execution at that line when DevTools is open (like a breakpoint)', 'Throws an error', 'Clears the console'], correct: 1, explanation: 'debugger; pauses script execution at that point if the browser DevTools is open, allowing inspection.' },
    { q: 'A breakpoint in debugging allows you to:', options: ['Speed up code execution', 'Pause execution at a specific line to inspect state', 'Remove errors automatically', 'Log all variables'], correct: 1, explanation: 'Breakpoints pause execution at a specified line, letting you inspect variable values and step through code.' },
    { q: 'console.table() is useful for:', options: ['Displaying data in a table format in the console', 'Adding a table to the DOM', 'Formatting HTML tables', 'Sorting array data'], correct: 0, explanation: 'console.table() displays array or object data in a nicely formatted table in the browser console.' },
    { q: 'localStorage stores data:', options: ['Only for the current session', 'Permanently until explicitly cleared', 'For 24 hours', 'Only in RAM'], correct: 1, explanation: 'localStorage persists data with no expiration. Data survives browser restarts until manually cleared.' },
    { q: 'sessionStorage stores data:', options: ['Permanently', 'Only for the current browser session (cleared when tab/window closes)', 'For 7 days', 'Across all browser tabs always'], correct: 1, explanation: 'sessionStorage stores data only for the duration of the page session. It is cleared when the tab closes.' },
    { q: 'Which method stores a key-value pair in localStorage?', options: ['localStorage.put()', 'localStorage.save()', 'localStorage.setItem()', 'localStorage.write()'], correct: 2, explanation: 'localStorage.setItem("key", "value") stores the value under the specified key.' },
    { q: 'Which method retrieves a value from localStorage?', options: ['localStorage.fetch()', 'localStorage.getItem()', 'localStorage.read()', 'localStorage.load()'], correct: 1, explanation: 'localStorage.getItem("key") returns the value for the given key, or null if not found.' },
    { q: 'Which method removes a specific key from localStorage?', options: ['localStorage.delete()', 'localStorage.remove()', 'localStorage.removeItem()', 'localStorage.erase()'], correct: 2, explanation: 'localStorage.removeItem("key") removes the item with the specified key from localStorage.' },
    { q: 'localStorage can store data of type:', options: ['Any JavaScript type directly', 'Only strings (objects must be JSON.stringifyd)', 'Only numbers', 'Only arrays'], correct: 1, explanation: 'localStorage stores data as strings. Objects/arrays must be converted with JSON.stringify() and parsed with JSON.parse().' },
    { q: 'Which method clears all data in localStorage?', options: ['localStorage.deleteAll()', 'localStorage.flush()', 'localStorage.clear()', 'localStorage.reset()'], correct: 2, explanation: 'localStorage.clear() removes all key-value pairs stored in localStorage for the current origin.' },
    { q: 'Cookies differ from localStorage because cookies:', options: ['Store more data', 'Are sent with every HTTP request to the server', 'Have no expiry option', 'Only work in modern browsers'], correct: 1, explanation: 'Cookies are automatically sent with every HTTP request to the server, unlike localStorage which is client-only.' },
    { q: 'sessionStorage vs localStorage: the key difference is:', options: ['localStorage is faster', 'sessionStorage is cleared when the tab closes; localStorage persists', 'localStorage is session-based', 'They are identical'], correct: 1, explanation: 'sessionStorage is temporary (tab session); localStorage persists across sessions until explicitly cleared.' },
    { q: 'Which Web Storage API property returns the number of stored items?', options: ['storage.count', 'storage.size', 'storage.length', 'storage.total'], correct: 2, explanation: 'localStorage.length / sessionStorage.length returns the number of key-value pairs currently stored.' },
    { q: 'Which event fires when a key is pressed down?', options: ['keypress', 'keydown', 'keyup', 'keyhold'], correct: 1, explanation: 'keydown fires when a key is pressed down. keyup fires when it is released. keypress is deprecated.' },
    { q: 'Which event fires when the mouse moves over an element?', options: ['mouseover', 'mousemove', 'mouseenter', 'hover'], correct: 0, explanation: 'mouseover fires when the pointer moves over an element or any of its children.' },
    { q: 'To prevent the default form submission behavior:', options: ['return true from submit handler', 'event.preventDefault() in submit handler', 'form.stop()', 'event.cancel()'], correct: 1, explanation: 'Calling event.preventDefault() in the submit event handler stops the browser default form submission.' },
    { q: 'Which event property gives the element that triggered the event?', options: ['event.element', 'event.origin', 'event.target', 'event.source'], correct: 2, explanation: 'event.target refers to the element that originally dispatched/triggered the event.' },
    { q: 'Which event property gives the element to which the listener is attached?', options: ['event.target', 'event.currentTarget', 'event.listener', 'event.element'], correct: 1, explanation: 'event.currentTarget is the element to which the event listener was attached (may differ from target during bubbling).' },
    { q: 'To validate a phone number using regex, you would use:', options: ['/[a-z]+/', '/^[0-9]{10}$/', '/\\w+/', '/[A-Z]{10}/'], correct: 1, explanation: '/^[0-9]{10}$/ matches exactly 10 digits - a basic 10-digit phone number pattern.' },
    { q: 'console.time() and console.timeEnd() are used to:', options: ['Set a timer on the page', 'Measure the time taken for a block of code to execute', 'Count function calls', 'Log timestamps only'], correct: 1, explanation: 'console.time("label") starts a timer; console.timeEnd("label") stops it and logs the elapsed time.' },
    { q: 'Linting a JavaScript file helps:', options: ['Speed up the browser', 'Detect potential errors and style issues before runtime', 'Compress the file size', 'Minify the code'], correct: 1, explanation: 'Linting (using tools like ESLint) analyzes code statically to catch bugs, bad practices, and style issues.' },
    { q: 'Which event fires when the page has fully loaded including all resources?', options: ['DOMContentLoaded', 'ready', 'load', 'onload'], correct: 2, explanation: 'The load event fires on window after the page and all dependent resources (images, scripts, CSS) have loaded.' },
    { q: 'Which CSS pseudo-class styles a valid input?', options: [':correct', ':valid', ':ok', ':check'], correct: 1, explanation: ':valid matches form elements whose value satisfies all validation constraints.' },
    { q: 'Error.name property returns:', options: ['The file where error occurred', 'The name of the error type (e.g., "TypeError")', 'The line number', 'The error code'], correct: 1, explanation: 'error.name returns the error type name as a string, e.g., "TypeError", "RangeError".' },
    { q: 'What is the output?\nlet a = [1, 2, 3];\na.push(4);\nconsole.log(a.length);', options: ['3', '5', '4', 'undefined'], correct: 2, explanation: 'push(4) appends 4 to the array, making its length 4.' },
    { q: 'What is the output of console.log([1, 2, 3].map(x => x * 2)); ?', options: ['[1, 2, 3]', '[2, 4, 6]', '[2, 3, 4]', '6'], correct: 1, explanation: 'map() applies x * 2 to each item and returns a new array [2, 4, 6].' },
    { q: 'What is the output of console.log([1, 2, 3, 4, 5].filter(x => x % 2 === 0)); ?', options: ['[1, 3, 5]', '[2, 4]', '[2, 4, 5]', '[0, 2, 4]'], correct: 1, explanation: 'filter() keeps only elements where x % 2 === 0 (even numbers): [2, 4].' },
    { q: 'What is the output of console.log([10, 20, 30, 40].slice(1, 3)); ?', options: ['[20, 30]', '[10, 20, 30]', '[20, 30, 40]', '[10, 20]'], correct: 0, explanation: 'slice(1, 3) extracts elements from index 1 up to (excluding) index 3, returning [20, 30].' },
    { q: 'In event bubbling, an event', options: ['travels from the target element up through its ancestors', 'travels from the document root down to the target', 'fires only on the target element', 'fires only on the document object'], correct: 0, explanation: 'In event bubbling, an event starts at the target element and propagates upward through its parent/ancestor elements.' },
    { q: 'Which method is used to attach an event handler to an element without overwriting existing handlers?', options: ['onclick()', 'attachEvent()', 'setEvent()', 'addEventListener()'], correct: 3, explanation: 'addEventListener() lets you attach multiple listeners to the same event without overwriting earlier ones.' },
    { q: 'Which method returns the first element that matches a given CSS selector?', options: ['document.querySelector()', 'document.getElementsByClass()', 'document.selectAll()', 'document.findElement()'], correct: 0, explanation: 'document.querySelector() returns the first Element matching the given CSS selector, or null if none matches.' },
  ],

  /* ── UNIT 5 ─ Front-End Application Development ───────────────────────── */

  js5: [ // Timers, ES6, Arrow Functions, JSON, Local/Session Storage, APIs, Apps
    { q: 'What does setTimeout() do?', options: ['Runs a function repeatedly at a fixed interval', 'Runs a function once after a specified delay (ms)', 'Pauses the script for a given time', 'Sets the system time'], correct: 1, explanation: 'setTimeout(callback, delay) executes the callback once after the specified delay in milliseconds.' },
    { q: 'What does setInterval() do?', options: ['Runs a function once', 'Runs a function repeatedly at a specified interval until cleared', 'Delays page load', 'Sets a countdown timer visually'], correct: 1, explanation: 'setInterval(callback, interval) repeatedly calls the callback every interval milliseconds until clearInterval() is called.' },
    { q: 'Which function stops a setInterval timer?', options: ['stopInterval()', 'clearInterval(id)', 'removeInterval()', 'cancelInterval()'], correct: 1, explanation: 'clearInterval(timerId) stops the interval using the ID returned by setInterval().' },
    { q: 'Which function cancels a setTimeout before it fires?', options: ['cancelTimeout()', 'clearTimeout(id)', 'stopTimeout()', 'removeTimeout()'], correct: 1, explanation: 'clearTimeout(timerId) cancels the timeout using the ID returned by setTimeout().' },
    { q: 'setTimeout(() => console.log("hi"), 0) - when does "hi" print?', options: ['Immediately, synchronously', 'After all synchronous code finishes (via event loop)', 'Never', 'Before the current function ends'], correct: 1, explanation: 'Even with 0ms delay, setTimeout is asynchronous. The callback runs after the current call stack is empty.' },
    { q: 'What does setInterval() return?', options: ['The result of the callback', 'A numeric ID used to clear the interval', 'A Promise', 'A boolean'], correct: 1, explanation: 'setInterval() returns a numeric timer ID that can be passed to clearInterval() to stop it.' },
    { q: 'requestAnimationFrame() is used for:', options: ['Setting delays in ms', 'Smooth animations synced with browser repaint cycle (60fps)', 'HTTP requests', 'Interval timers'], correct: 1, explanation: 'requestAnimationFrame() schedules a callback before the next browser repaint, ideal for smooth, 60fps animations.' },
    { q: 'ES6 (ECMAScript 2015) introduced which of the following?', options: ['var keyword', 'let, const, arrow functions, classes, modules', 'innerHTML', 'DOM API'], correct: 1, explanation: 'ES6 introduced let/const, arrow functions, classes, template literals, destructuring, modules, Promises, and more.' },
    { q: 'What is destructuring assignment in ES6?', options: ['Deleting object properties', 'Extracting values from arrays or objects into variables', 'Copying nested objects', 'Converting objects to strings'], correct: 1, explanation: 'Destructuring: const [a, b] = arr or const { x, y } = obj extracts values into named variables.' },
    { q: 'The spread operator (...) can be used to:', options: ['Only spread arrays', 'Spread iterables into individual elements or copy objects/arrays', 'Only spread objects', 'Create generators'], correct: 1, explanation: 'Spread (...) expands iterables into individual elements: [...arr1, ...arr2] or { ...obj1, ...obj2 }.' },
    { q: 'The rest parameter (...args) in a function:', options: ['Spreads an array', 'Collects remaining arguments into an array', 'Limits argument count', 'Creates optional parameters'], correct: 1, explanation: 'Rest parameter collects all remaining arguments into an array: function sum(...nums) { }.' },
    { q: 'ES6 classes are syntactic sugar over:', options: ['Arrays', 'Prototype-based inheritance', 'JSON objects', 'Module pattern'], correct: 1, explanation: 'ES6 class syntax provides a cleaner way to write constructor functions and prototype-based inheritance.' },
    { q: 'Which ES6 feature allows importing/exporting code between files?', options: ['require/module.exports', 'import/export (ES6 Modules)', 'include/exclude', 'load/unload'], correct: 1, explanation: 'ES6 modules use export to expose code and import to use it in other files, enabling modular code organization.' },
    { q: 'Map in ES6 is different from a plain object because:', options: ['Map cannot have string keys', 'Map maintains insertion order and can have any value type as key', 'Map is slower', 'Map is an array'], correct: 1, explanation: 'Map preserves insertion order, allows any type (including objects) as keys, and has a size property.' },
    { q: 'Set in ES6 is used to:', options: ['Store key-value pairs', 'Store only unique values, automatically removing duplicates', 'Replace arrays', 'Manage DOM events'], correct: 1, explanation: 'Set is a collection of unique values. Adding a duplicate value has no effect. Useful for deduplication.' },
    { q: 'Arrow functions in ES6 use which syntax?', options: ['function() {}', '() -> {}', '() => {}', 'fn() {}'], correct: 2, explanation: 'Arrow functions use: const add = (a, b) => a + b; - shorter syntax for function expressions.' },
    { q: 'Arrow functions differ from regular functions in that they:', options: ['Cannot take parameters', 'Do not have their own this context (they inherit this from enclosing scope)', 'Cannot return values', 'Must always have a function body'], correct: 1, explanation: 'Arrow functions do not have their own this. They inherit this from the surrounding lexical scope.' },
    { q: 'Which of the following is an arrow function with an implicit return?', options: ['const f = x => { return x * 2; }', 'const f = x => x * 2', 'const f = (x) { x * 2 }', 'const f => x { x * 2 }'], correct: 1, explanation: 'If the arrow function body is a single expression, braces and return can be omitted: x => x * 2.' },
    { q: 'Can arrow functions be used as constructors?', options: ['Yes, like regular functions', 'No, they cannot be called with new', 'Only in strict mode', 'Yes, with the new.target syntax'], correct: 1, explanation: 'Arrow functions cannot be used as constructors. Calling them with new throws a TypeError.' },
    { q: 'Arrow functions do not have:', options: ['Parameters', 'Return values', 'arguments object and their own this', 'Default parameters'], correct: 2, explanation: 'Arrow functions lack their own this, arguments, super, and new.target - they inherit from the outer scope.' },
    { q: 'An arrow function with no parameters uses:', options: ['() =>', 'void =>', '_ =>', 'no-param =>'], correct: 0, explanation: 'Arrow functions with no parameters require empty parentheses: const greet = () => "Hello";' },
    { q: 'What is the return value of: const double = n => n * 2; double(5)?', options: ['10', '5', '25', 'undefined'], correct: 0, explanation: 'n => n * 2 is an implicit return arrow function. double(5) returns 5 * 2 = 10.' },
    { q: 'To return an object literal from an arrow function, you:', options: ['Just return { }', 'Wrap the object in parentheses: () => ({ key: val })', 'Use the return keyword only', 'Cannot return objects'], correct: 1, explanation: 'Wrapping the object literal in () prevents JS from treating {} as a function body: () => ({ name: "JS" }).' },
    { q: 'JSON stands for:', options: ['JavaScript Object Node', 'JavaScript Object Notation', 'Java Standard Object Notation', 'JavaScript Online Network'], correct: 1, explanation: 'JSON (JavaScript Object Notation) is a lightweight, human-readable data interchange format.' },
    { q: 'Which of the following is valid JSON?', options: ['{ name: "Ankush" }', "{ 'name': 'Ankush' }", '{ "name": "Ankush" }', '{ name = "Ankush" }'], correct: 2, explanation: 'JSON requires double quotes for both keys and string values. Single quotes and unquoted keys are invalid.' },
    { q: 'Which of the following is NOT a valid JSON data type?', options: ['String', 'Array', 'Function', 'Number'], correct: 2, explanation: 'JSON supports: string, number, boolean, null, array, and object. Functions are not valid JSON values.' },
    { q: 'JSON is used primarily for:', options: ['Styling web pages', 'Data interchange between client and server', 'Running server-side code', 'Database management'], correct: 1, explanation: 'JSON is the most popular format for exchanging data between web clients and servers (APIs).' },
    { q: 'What does JSON.stringify({ score: undefined }) return?', options: ['{"score": undefined}', '{"score": null}', '{}', '"undefined"'], correct: 2, explanation: 'JSON.stringify() omits properties with undefined values. The result is "{}" - an empty JSON object.' },
    { q: 'Which JSON value represents the absence of a value?', options: ['undefined', 'NaN', 'null', 'void'], correct: 2, explanation: 'null is the JSON representation of an empty or absent value. undefined and NaN are not valid JSON.' },
    { q: 'To store an object in localStorage, you first need to:', options: ['Call object.toString()', 'Use JSON.stringify() to convert it to a string', 'Convert it to an array', 'Nothing - objects store directly'], correct: 1, explanation: 'localStorage only stores strings. Use JSON.stringify() to store objects, and JSON.parse() to retrieve them.' },
    { q: 'Which storage type persists data after the browser is closed?', options: ['sessionStorage', 'cookies with no expiry', 'localStorage', 'Both localStorage and persistent cookies'], correct: 3, explanation: 'Both localStorage and persistent (non-session) cookies survive browser restarts. sessionStorage does not.' },
    { q: 'Maximum storage capacity of localStorage is typically:', options: ['4 KB', '1 MB', '5-10 MB per origin', 'Unlimited'], correct: 2, explanation: 'localStorage typically offers 5-10 MB per origin (varies by browser), much more than cookies (4 KB).' },
    { q: 'Which storage is shared across tabs of the same origin?', options: ['sessionStorage', 'localStorage', 'Neither', 'Both equally'], correct: 1, explanation: 'localStorage is shared across all tabs and windows of the same origin. sessionStorage is per-tab.' },
    { q: 'API stands for:', options: ['Application Programming Interface', 'Applied Program Integration', 'Automated Programming Interaction', 'Application Protocol Interface'], correct: 0, explanation: 'API (Application Programming Interface) is a set of rules/endpoints allowing applications to communicate.' },
    { q: 'What is a REST API?', options: ['An API that only works with REST protocol', 'An architectural style using HTTP methods (GET, POST, PUT, DELETE) to manipulate resources', 'A compressed API format', 'An API for real-time streaming'], correct: 1, explanation: 'REST (Representational State Transfer) APIs use standard HTTP methods and status codes to access/manipulate resources.' },
    { q: 'Which built-in browser API is used to make HTTP requests?', options: ['XMLHttpRequest or fetch()', 'http.request()', 'browser.get()', 'ajax.call()'], correct: 0, explanation: 'The older XMLHttpRequest and the modern fetch() API are used to make HTTP requests in the browser.' },
    { q: 'fetch() returns:', options: ['The response data directly', 'A Promise that resolves to a Response object', 'A string of JSON', 'An XMLHttpRequest object'], correct: 1, explanation: 'fetch() returns a Promise. Chain .then(res => res.json()) to parse the JSON response body.' },
    { q: 'What HTTP method is used to retrieve data from a server?', options: ['POST', 'PUT', 'DELETE', 'GET'], correct: 3, explanation: 'GET is used to retrieve data. POST creates, PUT updates, DELETE removes resources.' },
    { q: 'What is a Promise in JavaScript?', options: ['A variable type', 'An object representing the eventual completion or failure of an async operation', 'A synchronous function wrapper', 'A type of loop'], correct: 1, explanation: 'A Promise is an object with pending, fulfilled, or rejected states, used to handle asynchronous operations.' },
    { q: 'async/await in JavaScript is used to:', options: ['Create synchronous code', 'Write asynchronous code that looks synchronous using Promises', 'Speed up loops', 'Handle DOM events'], correct: 1, explanation: 'async functions return Promises. await pauses execution until the Promise resolves, making async code readable.' },
    { q: 'Which status code indicates a successful HTTP response?', options: ['404', '500', '200', '301'], correct: 2, explanation: '200 OK means the request was successful. 404 = Not Found, 500 = Server Error, 301 = Redirect.' },
    { q: 'CORS stands for:', options: ['Cross-Origin Resource Sharing', 'Client-Origin Request System', 'Cross-Object Resource Server', 'Content-Origin Response Standard'], correct: 0, explanation: 'CORS (Cross-Origin Resource Sharing) is a browser security mechanism controlling cross-origin HTTP requests.' },
    { q: 'An API endpoint is:', options: ['A database table', 'A specific URL that accepts requests and returns data', 'A JavaScript function', 'An HTML form'], correct: 1, explanation: 'An API endpoint is a specific URL (e.g., /api/users) that the server exposes to interact with resources.' },
    { q: 'Which of the following best describes a Single Page Application (SPA)?', options: ['A website with one HTML page that is fully static', 'A web app that dynamically updates content without full page reloads', 'An app that works offline only', 'A one-page printed document'], correct: 1, explanation: 'SPAs load a single HTML page and dynamically rewrite content as the user interacts, using JS and APIs.' },
    { q: 'Which tool bundles JavaScript modules into a single file for browsers?', options: ['Babel', 'Webpack or Vite', 'ESLint', 'PostCSS'], correct: 1, explanation: 'Module bundlers like Webpack, Vite, or Parcel bundle JS modules and assets into optimized files for browsers.' },
    { q: 'Babel is used for:', options: ['Bundling files', 'Transpiling modern JS (ES6+) to ES5 for older browser compatibility', 'Linting code', 'Minifying CSS'], correct: 1, explanation: 'Babel is a JavaScript transpiler that converts ES6+ code into ES5, ensuring compatibility with older browsers.' },
    { q: 'npm stands for:', options: ['Node Package Module', 'Node Package Manager', 'Network Package Manager', 'New Project Manager'], correct: 1, explanation: 'npm (Node Package Manager) is the default package manager for Node.js, used to install JS libraries.' },
    { q: 'What is a callback function?', options: ['A function that always returns undefined', 'A function passed as an argument to another function and called later', 'A function called at page load automatically', 'A recursive function'], correct: 1, explanation: 'A callback is a function passed to another function as an argument, to be executed after an operation completes.' },
    { q: 'Which of the following correctly fetches data and logs it?', options: ['fetch(url).then(res => res.json()).then(data => console.log(data))', 'fetch(url).get(data => console.log(data))', 'ajax(url, data => console.log(data))', 'http.get(url).log()'], correct: 0, explanation: 'fetch(url).then(res => res.json()).then(data => ...) is the correct pattern to fetch and use JSON data.' },
    { q: 'An async function always returns:', options: ['A string', 'undefined', 'A Promise', 'A boolean'], correct: 2, explanation: 'async functions always return a Promise, even if you return a plain value - it gets wrapped automatically.' },
    { q: 'Which keyword is used to handle rejected Promises in async/await?', options: ['reject', 'catch after await', 'try-catch wrapping the await', 'error handler'], correct: 2, explanation: 'In async/await, wrap await calls in try-catch to handle rejected Promises, similar to synchronous error handling.' },
    { q: 'Minification of JavaScript means:', options: ['Adding more comments', 'Removing whitespace, comments, and shortening names to reduce file size', 'Splitting into modules', 'Encrypting the code'], correct: 1, explanation: 'Minification reduces file size by removing unnecessary characters, improving page load performance.' },
    { q: 'Which method of the History API changes the URL without reloading the page?', options: ['window.location.href = url', 'history.pushState()', 'window.reload()', 'location.replace()'], correct: 1, explanation: 'history.pushState(state, title, url) changes the browser URL and adds to history without a page reload - key for SPAs.' },
    { q: 'Service Workers in PWAs are used for:', options: ['Styling components', 'Background sync, push notifications, and caching for offline support', 'Database management', 'DOM manipulation'], correct: 1, explanation: 'Service Workers run in the background, intercept network requests, and enable offline caching and push notifications.' },
    { q: 'Which of the following is NOT an ES6 feature?', options: ['Arrow functions', 'let and const', 'var keyword', 'Template literals'], correct: 2, explanation: 'var was part of original JavaScript (ES1). Arrow functions, let/const, and template literals are ES6 additions.' },
    { q: 'A Progressive Web App (PWA) can:', options: ['Only run on Android', 'Work offline and be installable on devices like a native app', 'Only use CSS', 'Run only in Chrome'], correct: 1, explanation: 'PWAs use Service Workers, manifests, and caching to work offline and be installable across devices.' },
    { q: 'What is the purpose of the .gitignore file in a project?', options: ['List files to delete', 'List files and folders that Git should not track (e.g., node_modules)', 'Configure GitHub Actions', 'Set Git username'], correct: 1, explanation: '.gitignore tells Git which files/folders to exclude from version control (e.g., node_modules, .env).' },
    { q: 'Which object provides access to browser history in JavaScript?', options: ['document.history', 'window.history', 'browser.history', 'navigator.history'], correct: 1, explanation: 'window.history provides methods like pushState(), back(), forward() to navigate browser history.' },
    { q: 'What is a Generator function in JavaScript?', options: ['A function that always returns undefined', 'A function that can pause and resume execution using yield', 'A function that generates random numbers', 'A constructor function'], correct: 1, explanation: 'Generator functions (function*) use yield to pause execution and return values one at a time.' },
    { q: 'JSON.stringify() can optionally take a replacer and:', options: ['A filter function only', 'A space parameter for indented output', 'A type converter only', 'A parser function'], correct: 1, explanation: 'JSON.stringify(value, replacer, space) - space (number or string) controls indentation of the output.' },
    { q: 'Which event fires when localStorage data changes in another tab?', options: ['storagechange', 'storage', 'localchange', 'webstorage'], correct: 1, explanation: 'The storage event on window fires when localStorage is modified in another tab of the same origin.' },
    { q: 'Which ES6 feature allows re-exporting from another module?', options: ['export default', 'export * from "module"', 'import all', 'module.export'], correct: 1, explanation: 'export * from "module" re-exports all exports from another module, useful for creating index files.' },
    { q: 'What is the purpose of package.json in a front-end project?', options: ['Defines CSS styles', 'Lists project metadata, dependencies, and scripts for Node.js/npm', 'Contains HTML templates', 'Stores API keys'], correct: 1, explanation: 'package.json is the manifest file for Node-based projects, listing dependencies, scripts, and metadata.' },
    { q: 'Symbol() in ES6 creates:', options: ['A string identifier', 'A unique, immutable primitive value', 'An integer ID', 'An object key string'], correct: 1, explanation: 'Symbol() creates a guaranteed unique primitive, useful as object property keys to avoid name collisions.' },
    { q: 'To create a countdown timer, which method is most appropriate?', options: ['setTimeout only', 'setInterval', 'requestAnimationFrame only', 'Infinite while loop'], correct: 1, explanation: 'setInterval is ideal for countdowns - repeatedly decrement the counter at a fixed interval, then clearInterval when done.' },
    { q: 'Which of the following is equivalent to: function add(a, b) { return a + b; }?', options: ['add = a, b => a + b', 'const add = (a, b) => a + b', 'const add = a + b => a + b', 'arrow add(a, b) => a + b'], correct: 1, explanation: 'const add = (a, b) => a + b; is the arrow function equivalent of the traditional function declaration.' },
    { q: 'Arrow functions are often preferred for:', options: ['Constructor functions', 'Object methods that use this', 'Short callbacks and array method callbacks', 'Generator functions'], correct: 2, explanation: 'Arrow functions are ideal for short callbacks: [1,2,3].map(n => n * 2) - concise and lexical this binding.' },
    { q: 'Which Web Storage API property returns the number of stored items?', options: ['storage.count', 'storage.size', 'storage.length', 'storage.total'], correct: 2, explanation: 'localStorage.length / sessionStorage.length returns the number of key-value pairs currently stored.' },
    { q: 'Which of the following is a JavaScript framework for building UIs?', options: ['Django', 'Laravel', 'React', 'Flask'], correct: 2, explanation: 'React (by Meta) is a popular JavaScript library for building component-based user interfaces.' },
    { q: 'What HTTP status code means "Not Found"?', options: ['200', '301', '403', '404'], correct: 3, explanation: '404 Not Found indicates the requested resource could not be found on the server.' },
    { q: 'What HTTP status code means "Server Error"?', options: ['200', '404', '500', '401'], correct: 2, explanation: '500 Internal Server Error indicates something went wrong on the server side.' },
    { q: 'Which of these creates an ES6 class?', options: ['class Person { constructor() {} }', 'function Person() {}', 'var Person = {}', 'object Person {}'], correct: 0, explanation: 'ES6 class syntax: class ClassName { constructor() {} methodName() {} }' },
    { q: 'Which of the following is a Promise method to run multiple promises in parallel?', options: ['Promise.all()', 'Promise.run()', 'Promise.many()', 'Promise.parallel()'], correct: 0, explanation: 'Promise.all([p1, p2, p3]) runs promises in parallel and resolves when all resolve, or rejects on first rejection.' },
    { q: 'What does the fetch API .json() method do?', options: ['Converts JS to JSON', 'Parses the response body as JSON', 'Sends JSON data', 'Validates JSON format'], correct: 1, explanation: 'response.json() reads the Response body and returns a Promise that resolves with the parsed JSON data.' },
    { q: 'Which property of navigator gives information about the browser?', options: ['navigator.browser', 'navigator.userAgent', 'navigator.info', 'navigator.client'], correct: 1, explanation: 'navigator.userAgent returns a string with information about the browser name, version, and operating system.' },
    { q: 'Which ES6 method creates a new array by iterating with a callback and flattening by one level?', options: ['flatMap()', 'mapFlat()', 'flatten()', 'reduceMap()'], correct: 0, explanation: 'flatMap() maps each element and then flattens the result by one level - equivalent to map() followed by flat(1).' },
    { q: 'What is the output of console.log(JSON.stringify({a: 1, b: "x"})); ?', options: ['{a:1,b:x}', '[object Object]', '{"a":1,"b":"x"}', '["a","b"]'], correct: 2, explanation: 'JSON.stringify() serializes the object into valid JSON string format with double-quoted keys and string values: {"a":1,"b":"x"}.' },
    { q: 'Which statement about localStorage is correct?', options: ['Data is deleted when the tab is closed', 'It can store only numbers', 'Data stays stored even after the browser is closed', 'It is sent to the server with every request'], correct: 2, explanation: 'localStorage persists across browser sessions until explicitly cleared.' },
    { q: 'What is the order of output?\nconsole.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");', options: ['A, B, C', 'A, C, B', 'B, A, C', 'C, B, A'], correct: 1, explanation: 'Synchronous logs "A" and "C" execute before the 0ms setTimeout callback "B" runs from the task queue.' },
    { q: 'What is the output?\nconst f = (a, b) => a + b;\nconsole.log(f(2, 3));', options: ['23', '5', 'undefined', 'NaN'], correct: 1, explanation: 'The arrow function returns a + b = 2 + 3 = 5.' },
  ],

};

/* ════════════════════════════════════════════════════════════
   3.  QUIZ STATE
════════════════════════════════════════════════════════════ */
const state = {
  studentName:          '',
  studentPhone:         '',
  studentQuid:          '',
  studentSection:       '',
  selectedSemester:     'ALL',
  selectedTrack:        'ALL',
  selectedSubjectCode:  '',
  selectedSubjectTitle: '',
  selectedUnits:        [],

  questions:        [],
  currentIndex:     0,
  userAnswers:      [],
  markedForReview:  [],
  visitedQuestions: [],

  totalSeconds:  0,
  secondsLeft:   0,
  timerInterval: null,
  timeTakenSec:  0,

  isQuizActive:   false,
  tabSwitchCount: 0,
  navDirection:   'pop',
  celebratedMilestones: {},
  xp:             0,
  combo:          0,
  questionOpenedAt: 0,
};

/* ════════════════════════════════════════════════════════════
   4.  DOM CACHE
════════════════════════════════════════════════════════════ */
let dom = {};

function cacheDom() {
  dom = {
    themeToggle: document.getElementById('themeToggle'),
    screens: {
      details: document.getElementById('screen-details'),
      quiz:    document.getElementById('screen-quiz'),
      result:  document.getElementById('screen-result'),
      admin:   document.getElementById('screen-admin'),
    },
    // Resume Quiz Banner Elements
    resumeQuizBanner: document.getElementById('resumeQuizBanner'),
    resumeQuizInfo:   document.getElementById('resumeQuizInfo'),
    btnResumeQuiz:    document.getElementById('btnResumeQuiz'),
    btnDiscardQuiz:   document.getElementById('btnDiscardQuiz'),

    detailsForm:         document.getElementById('detailsForm'),
    studentName:         document.getElementById('studentName'),
    studentPhone:        document.getElementById('studentPhone'),
    studentQuid:         document.getElementById('studentQuid'),
    studentSection:      document.getElementById('studentSection'),
    studentSemester:     document.getElementById('studentSemester'),
    studentTrack:        document.getElementById('studentTrack'),
    studentSubject:      document.getElementById('studentSubject'),
    studentUnit:         document.getElementById('studentUnit'),
    nameError:           document.getElementById('nameError'),
    phoneError:          document.getElementById('phoneError'),
    quidError:           document.getElementById('quidError'),
    sectionError:        document.getElementById('sectionError'),
    subjectHint:         document.getElementById('subjectHint'),
    subjectError:        document.getElementById('subjectError'),
    unitError:           document.getElementById('unitError'),
    unitSyllabusPreview: document.getElementById('unitSyllabusPreview'),
    quizInfoNotice:      document.getElementById('quizInfoNotice'),
    quizMetaName:   document.getElementById('quizMetaName'),
    quizMetaTopic:  document.getElementById('quizMetaTopic'),
    timerDisplay:   document.getElementById('timerDisplay'),
    progressBar:    document.getElementById('progressBar'),
    statAnswered:   document.getElementById('statAnswered'),
    statUnanswered: document.getElementById('statUnanswered'),
    statMarked:     document.getElementById('statMarked'),
    gameXpCounter:  document.getElementById('gameXpCounter'),
    gameComboMeter: document.getElementById('gameComboMeter'),
    gameRoundBanner: document.getElementById('gameRoundBanner'),
    gameMilestoneBanner: document.getElementById('gameMilestoneBanner'),
    questionPanel:  document.querySelector('.question-panel'),
    quizFxLayer:    document.getElementById('quizFxLayer'),
    quizVibePill:   document.getElementById('quizVibePill'),
    confettiContainer: document.getElementById('confettiContainer'),
    questionCount:  document.getElementById('questionCount'),
    markBadge:      document.getElementById('markBadge'),
    questionText:   document.getElementById('questionText'),
    optionsList:    document.getElementById('optionsList'),
    btnPrev:        document.getElementById('btnPrev'),
    btnMark:        document.getElementById('btnMark'),
    btnNext:        document.getElementById('btnNext'),
    btnSubmit:      document.getElementById('btnSubmit'),
    navGrid:        document.getElementById('navGrid'),

    // Anti-Cheating, Sound & Fullscreen
    cheatingWarningToast: document.getElementById('cheatingWarningToast'),
    cheatingToastText:    document.getElementById('cheatingToastText'),
    btnToggleAutoNext:    document.getElementById('btnToggleAutoNext'),
    btnToggleSound:       document.getElementById('btnToggleSound'),
    btnToggleFullscreen:  document.getElementById('btnToggleFullscreen'),

    resultPassFail:   document.getElementById('resultPassFail'),
    gameRankStamp:    document.getElementById('gameRankStamp'),
    resultVibeBanner: document.getElementById('resultVibeBanner'),
    donutFill:      document.getElementById('donutFill'),
    scorePercent:   document.getElementById('scorePercent'),
    rStudentName:   document.getElementById('rStudentName'),
    rQuid:          document.getElementById('rQuid'),
    rSection:       document.getElementById('rSection'),
    rSubject:       document.getElementById('rSubject'),
    rTotal:         document.getElementById('rTotal'),
    rCorrect:       document.getElementById('rCorrect'),
    rIncorrect:     document.getElementById('rIncorrect'),
    rUnattempted:   document.getElementById('rUnattempted'),
    rPercent:       document.getElementById('rPercent'),
    rTimeTaken:     document.getElementById('rTimeTaken'),
    rTabSwitches:   document.getElementById('rTabSwitches'),
    btnDownloadCert:document.getElementById('btnDownloadCert'),
    btnDownloadCSV: document.getElementById('btnDownloadCSV'),
    btnDownloadJSON:document.getElementById('btnDownloadJSON'),
    btnPrint:       document.getElementById('btnPrint'),
    btnDownload:    document.getElementById('btnDownload'),
    btnRetry:       document.getElementById('btnRetry'),
    reviewList:     document.getElementById('reviewList'),
    submitModal:    document.getElementById('submitModal'),
    modalBody:      document.getElementById('modalBody'),
    btnModalCancel: document.getElementById('btnModalCancel'),
    btnModalConfirm:document.getElementById('btnModalConfirm'),

    // Certificate Modal Elements
    certificateModal:        document.getElementById('certificateModal'),
    btnCloseCertModal:       document.getElementById('btnCloseCertModal'),
    btnCloseCertModalBottom: document.getElementById('btnCloseCertModalBottom'),
    btnPrintCert:            document.getElementById('btnPrintCert'),
    certStudentName:         document.getElementById('certStudentName'),
    certSection:             document.getElementById('certSection'),
    certQuid:                document.getElementById('certQuid'),
    certExamTitle:           document.getElementById('certExamTitle'),
    certTotalQ:              document.getElementById('certTotalQ'),
    certScore:               document.getElementById('certScore'),
    certPercent:             document.getElementById('certPercent'),
    certDate:                document.getElementById('certDate'),
    certHash:                document.getElementById('certHash'),

    // Admin & Modal Elements
    btnOpenAdminLogin: document.getElementById('btnOpenAdminLogin'),
    footerAdminBtn:    document.getElementById('footerAdminBtn'),
    adminLoginModal:   document.getElementById('adminLoginModal'),
    adminLoginForm:    document.getElementById('adminLoginForm'),
    adminLoginPinInput:document.getElementById('adminLoginPinInput'),
    btnAdminTogglePin: document.getElementById('btnAdminTogglePin'),
    adminLoginErrorMsg:document.getElementById('adminLoginErrorMsg'),
    btnAdminLoginCancel:document.getElementById('btnAdminLoginCancel'),

    btnAdminGoStudent: document.getElementById('btnAdminGoStudent'),
    btnAdminExportJSON:document.getElementById('btnAdminExportJSON'),
    btnAdminExportCSV: document.getElementById('btnAdminExportCSV'),
    btnAdminViewJSON:  document.getElementById('btnAdminViewJSON'),
    btnAdminImportJSON:document.getElementById('btnAdminImportJSON'),
    adminJsonFileInput:document.getElementById('adminJsonFileInput'),
    btnAdminPrintSheet:document.getElementById('btnAdminPrintSheet'),
    btnAdminOpenSyncModal:document.getElementById('btnAdminOpenSyncModal'),
    btnAdminAddDemo:   document.getElementById('btnAdminAddDemo'),
    btnAdminClearAll:  document.getElementById('btnAdminClearAll'),
    btnAdminChangePin: document.getElementById('btnAdminChangePin'),
    btnAdminLogout:    document.getElementById('btnAdminLogout'),

    adminStatTotal:    document.getElementById('adminStatTotal'),
    adminStatPassed:   document.getElementById('adminStatPassed'),
    adminStatPassRate: document.getElementById('adminStatPassRate'),
    adminStatFailed:   document.getElementById('adminStatFailed'),
    adminStatFailRate: document.getElementById('adminStatFailRate'),
    adminStatAvgScore: document.getElementById('adminStatAvgScore'),
    adminStatSectionCounts: document.getElementById('adminStatSectionCounts'),

    adminSearchInput:  document.getElementById('adminSearchInput'),
    adminSectionFilter:document.getElementById('adminSectionFilter'),
    adminStatusFilter: document.getElementById('adminStatusFilter'),
    adminSortBy:       document.getElementById('adminSortBy'),
    adminRecordCountNotice: document.getElementById('adminRecordCountNotice'),
    adminTableBody:    document.getElementById('adminTableBody'),
    adminEmptyNotice:  document.getElementById('adminEmptyNotice'),
    btnAdminEmptyAddDemo: document.getElementById('btnAdminEmptyAddDemo'),

    adminJsonModal:    document.getElementById('adminJsonModal'),
    adminRawJsonBox:   document.getElementById('adminRawJsonBox'),
    btnCloseAdminJsonModal: document.getElementById('btnCloseAdminJsonModal'),
    btnAdminCopyJson:  document.getElementById('btnAdminCopyJson'),
    btnAdminDownloadJsonFile: document.getElementById('btnAdminDownloadJsonFile'),

    adminSyncModal:    document.getElementById('adminSyncModal'),
    btnCloseAdminSyncModal: document.getElementById('btnCloseAdminSyncModal'),
    adminGoogleSheetUrlInput: document.getElementById('adminGoogleSheetUrlInput'),
    btnAdminSaveSheetUrl: document.getElementById('btnAdminSaveSheetUrl'),

    // GitHub Sync Modal Elements
    btnAdminOpenGitHubModal: document.getElementById('btnAdminOpenGitHubModal'),
    adminGitHubModal: document.getElementById('adminGitHubModal'),
    btnCloseAdminGitHubModal: document.getElementById('btnCloseAdminGitHubModal'),
    btnCloseAdminGitHubModalBottom: document.getElementById('btnCloseAdminGitHubModalBottom'),
    btnAdminTriggerGitPush: document.getElementById('btnAdminTriggerGitPush'),
    adminGitPushStatus: document.getElementById('adminGitPushStatus'),
    adminGitHubTokenInput: document.getElementById('adminGitHubTokenInput'),
    btnAdminSaveGitHubToken: document.getElementById('btnAdminSaveGitHubToken'),
    btnAdminApiPushGitHub: document.getElementById('btnAdminApiPushGitHub'),
    adminGitHubApiStatus: document.getElementById('adminGitHubApiStatus')
  };
}

/* ════════════════════════════════════════════════════════════
   5.  UTILITIES
════════════════════════════════════════════════════════════ */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function showScreen(name) {
  Object.entries(dom.screens).forEach(([key, el]) => {
    if (el) el.classList.toggle('active', key === name);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ════════════════════════════════════════════════════════════
   6.  THEME
════════════════════════════════════════════════════════════ */
function applyVibeMode(vibe, persist = true) {
  const valid = ['midnight', 'pastel', 'matrix'];
  const chosen = valid.includes(vibe) ? vibe : 'pastel';
  const theme = chosen === 'pastel' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-vibe', chosen);
  document.documentElement.setAttribute('data-theme', theme);
  if (dom.themeToggle) dom.themeToggle.textContent = theme === 'dark' ? '\u2600\ufe0f' : '\U0001f319';
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('#vibeModeStrip .vibe-chip').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-vibe') === chosen);
    });
  }
  if (persist) {
    localStorage.setItem('ccq-vibe', chosen);
    localStorage.setItem('ccq-theme', theme);
  }
}

function initTheme() {
  const savedVibe = localStorage.getItem('ccq-vibe');
  const savedTheme = localStorage.getItem('ccq-theme');
  let initialVibe = 'pastel';
  if (savedVibe && ['midnight', 'pastel', 'matrix'].includes(savedVibe)) {
    initialVibe = savedVibe;
  } else if (savedTheme === 'dark') {
    initialVibe = 'midnight';
  }
  applyVibeMode(initialVibe, false);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const nextVibe = current === 'dark' ? 'pastel' : 'midnight';
  applyVibeMode(nextVibe, true);
  playQuizSfx('nav');
}

/* ════════════════════════════════════════════════════════════
   7.  REGISTRATION / DETAILS SCREEN
════════════════════════════════════════════════════════════ */
function validateDetails() {
  let valid = true;
  let firstInvalid = null;

  // Auto-fill Quiz ID if user left it blank
  if (dom.studentQuid) {
    let quid = dom.studentQuid.value.trim();
    if (!quid) {
      quid = 'QUID-101';
      dom.studentQuid.value = quid;
    }
    if (dom.quidError) dom.quidError.textContent = '';
  }

  // Name check
  const name = dom.studentName ? dom.studentName.value.trim() : '';
  if (name.length < 2) {
    if (dom.nameError) dom.nameError.textContent = '⚠️ Please enter your full name (at least 2 characters).';
    if (!firstInvalid && dom.studentName) firstInvalid = dom.studentName;
    valid = false;
  } else {
    if (dom.nameError) dom.nameError.textContent = '';
  }

  // Validate Indian Phone Number (10 digits)
  let rawPhone = dom.studentPhone ? dom.studentPhone.value.trim().replace(/\D/g, '') : '';
  if (rawPhone.length === 12 && rawPhone.startsWith('91')) {
    rawPhone = rawPhone.slice(2);
  } else if (rawPhone.length === 11 && rawPhone.startsWith('0')) {
    rawPhone = rawPhone.slice(1);
  }

  if (!/^\d{10}$/.test(rawPhone)) {
    if (dom.phoneError) dom.phoneError.textContent = '⚠️ Please enter a valid 10-digit Indian mobile number.';
    if (!firstInvalid && dom.studentPhone) firstInvalid = dom.studentPhone;
    valid = false;
  } else {
    if (dom.phoneError) dom.phoneError.textContent = '';
  }

  // Section check (A, B, C, D, E, F, G, H, I, J, K, L)
  const allowedSections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  const section = dom.studentSection ? dom.studentSection.value.trim().toUpperCase() : '';
  if (!allowedSections.includes(section)) {
    if (dom.sectionError) dom.sectionError.textContent = '⚠️ Please select a Section (A to L).';
    if (!firstInvalid && dom.studentSection) firstInvalid = dom.studentSection;
    valid = false;
  } else {
    if (dom.sectionError) dom.sectionError.textContent = '';
  }

  // Subject check
  const selectedCode = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  if (!selectedCode) {
    if (dom.subjectError) dom.subjectError.textContent = '⚠️ Please select a Subject from the dropdown.';
    if (!firstInvalid && dom.studentSubject) firstInvalid = dom.studentSubject;
    valid = false;
  } else {
    if (dom.subjectError) dom.subjectError.textContent = '';
  }

  // Unit dropdown selection check
  const selectedUnit = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  if (!selectedUnit) {
    if (dom.unitError) dom.unitError.textContent = '⚠️ Please select a Unit from the dropdown.';
    if (!firstInvalid && dom.studentUnit) firstInvalid = dom.studentUnit;
    valid = false;
  } else if (selectedCode && getPoolCountForSelection(selectedCode, selectedUnit === 'all' ? ALL_UNIT_KEYS : [selectedUnit]) === 0) {
    if (dom.unitError) dom.unitError.textContent = '⚠️ Questions for this selection are coming soon. Please pick a live subject.';
    if (!firstInvalid && dom.studentUnit) firstInvalid = dom.studentUnit;
    valid = false;
  } else {
    if (dom.unitError) dom.unitError.textContent = '';
  }

  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return valid;
}

function handleDetailsSubmit(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (!validateDetails()) return;

  // Extract clean 10-digit number and prepend India country code +91
  let rawPhone = dom.studentPhone ? dom.studentPhone.value.trim().replace(/\D/g, '') : '';
  if (rawPhone.length === 12 && rawPhone.startsWith('91')) rawPhone = rawPhone.slice(2);
  else if (rawPhone.length === 11 && rawPhone.startsWith('0')) rawPhone = rawPhone.slice(1);

  state.studentName    = dom.studentName ? dom.studentName.value.trim() : 'Student';
  state.studentPhone   = '+91' + rawPhone;
  state.studentQuid    = (dom.studentQuid && dom.studentQuid.value.trim()) ? dom.studentQuid.value.trim() : 'QUID-101';
  state.studentSection = dom.studentSection ? dom.studentSection.value.trim() : 'I';

  const subjCode = dom.studentSubject ? dom.studentSubject.value.trim() : 'CS31105';
  const subjObj = getSubjectByCode(subjCode);
  state.selectedSemester     = dom.studentSemester ? dom.studentSemester.value.trim() : 'ALL';
  state.selectedTrack        = dom.studentTrack ? dom.studentTrack.value.trim() : 'ALL';
  state.selectedSubjectCode  = subjCode || 'CS31105';
  state.selectedSubjectTitle = subjObj ? subjObj.title : 'Front-End Web Development';

  // Store selected units for display
  state.selectedUnits = getSelectedUnits();

  startQuiz();
}

/* ════════════════════════════════════════════════════════════
   8.  BUILD QUESTION POOL — 50 RANDOM FROM SELECTED SUBJECT & UNIT
════════════════════════════════════════════════════════════ */
const QUIZ_QUESTION_LIMIT = 50;
const ALL_UNIT_KEYS = ['unit1', 'unit2', 'unit3', 'unit4', 'unit5'];
const UNIT_ROMAN = { unit1: 'Unit I', unit2: 'Unit II', unit3: 'Unit III', unit4: 'Unit IV', unit5: 'Unit V' };

// Legacy Unit -> Topic IDs mapping for CS31105
const UNIT_TOPIC_MAP = {
  unit1: [...ALL_HTML_TOPICS, 'custom_core'],   // Unit I  : HTML
  unit2: [...ALL_CSS_TOPICS],                   // Unit II : CSS
  unit3: ['js1', 'js2'],                        // Unit III: JS Fundamentals
  unit4: ['js3', 'js4'],                        // Unit IV : JS Interactive Web
  unit5: ['js5'],                               // Unit V  : Front-End Applications
};

function getUnitQuestionsFromLegacyBank(unitKey) {
  const topics = UNIT_TOPIC_MAP[unitKey] || [];
  const seen = new Set();
  const list = [];
  topics.forEach(topicId => {
    (QUESTION_BANK[topicId] || []).forEach(item => {
      const key = (item.q || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    });
  });
  return list;
}

// Bridge legacy CS31105 (Front-End Web Development) question bank into SUBJECT_QUESTION_BANK
(function bridgeLegacyWebDevBank() {
  window.SUBJECT_QUESTION_BANK = window.SUBJECT_QUESTION_BANK || {};
  const existing = window.SUBJECT_QUESTION_BANK.CS31105 || {};
  window.SUBJECT_QUESTION_BANK.CS31105 = {
    unit1: (existing.unit1 && existing.unit1.length) ? existing.unit1 : getUnitQuestionsFromLegacyBank('unit1'),
    unit2: (existing.unit2 && existing.unit2.length) ? existing.unit2 : getUnitQuestionsFromLegacyBank('unit2'),
    unit3: (existing.unit3 && existing.unit3.length) ? existing.unit3 : getUnitQuestionsFromLegacyBank('unit3'),
    unit4: (existing.unit4 && existing.unit4.length) ? existing.unit4 : getUnitQuestionsFromLegacyBank('unit4'),
    unit5: (existing.unit5 && existing.unit5.length) ? existing.unit5 : getUnitQuestionsFromLegacyBank('unit5'),
  };
})();

function getSubjectCatalogList() {
  if (Array.isArray(window.QU_SUBJECTS) && window.QU_SUBJECTS.length > 0) {
    return window.QU_SUBJECTS;
  }
  return [{
    code: 'CS31105',
    title: 'Front-End Web Development',
    semester: 1,
    tracks: ['CSE', 'AIML', 'CSDF', 'DS', 'FSD', 'CTIS', 'AIR'],
    units: {
      unit1: { title: 'HTML Fundamentals', topics: 'Tags, Forms, Tables, Semantic HTML' },
      unit2: { title: 'CSS Styling', topics: 'Selectors, Box Model, Flexbox, Grid, Animations' },
      unit3: { title: 'JS Fundamentals', topics: 'Variables, Loops, Functions, Scope' },
      unit4: { title: 'JS Interactive Web', topics: 'Arrays, DOM, Events, Storage' },
      unit5: { title: 'Front-End Applications', topics: 'ES6, JSON, APIs, fetch()' },
    }
  }];
}

function getSubjectByCode(code) {
  if (!code) return null;
  if (window.QU_SUBJECT_MAP && window.QU_SUBJECT_MAP[code]) {
    return window.QU_SUBJECT_MAP[code];
  }
  return getSubjectCatalogList().find(s => s.code === code) || null;
}

function getSubjectUnitQuestions(code, unitKey) {
  const bank = window.SUBJECT_QUESTION_BANK || {};
  const subjBank = bank[code];
  if (subjBank && Array.isArray(subjBank[unitKey])) {
    return subjBank[unitKey];
  }
  if (code === 'CS31105') {
    return getUnitQuestionsFromLegacyBank(unitKey);
  }
  return [];
}

function getPoolCountForSelection(code, unitKeys) {
  const seen = new Set();
  let count = 0;
  (unitKeys || []).forEach(uKey => {
    getSubjectUnitQuestions(code, uKey).forEach(item => {
      const key = (item.q || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        count++;
      }
    });
  });
  return count;
}

function getSubjectTotalQuestions(code) {
  return getPoolCountForSelection(code, ALL_UNIT_KEYS);
}

function populateSubjectDropdown() {
  if (!dom.studentSubject) return;
  const semVal = dom.studentSemester ? dom.studentSemester.value : 'ALL';
  const trackVal = dom.studentTrack ? dom.studentTrack.value : 'ALL';
  const prevSelected = dom.studentSubject.value || state.selectedSubjectCode || '';

  const allSubjects = getSubjectCatalogList();
  const filtered = [];
  const seenCodes = new Set();
  allSubjects.forEach(s => {
    const matchSem = semVal === 'ALL' || String(s.semester) === String(semVal);
    const matchTrack = trackVal === 'ALL' || (Array.isArray(s.tracks) && s.tracks.includes(trackVal));
    if (matchSem && matchTrack && !seenCodes.has(s.code)) {
      seenCodes.add(s.code);
      filtered.push(s);
    }
  });

  // Order live subjects first by semester, pending subjects afterwards
  filtered.sort((a, b) => {
    const aLive = getSubjectTotalQuestions(a.code) > 0 ? 0 : 1;
    const bLive = getSubjectTotalQuestions(b.code) > 0 ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;
    if (a.semester !== b.semester) return a.semester - b.semester;
    return a.code.localeCompare(b.code);
  });

  dom.studentSubject.innerHTML = '<option value="">— Select Subject —</option>';
  let liveCount = 0;
  let soonCount = 0;

  filtered.forEach(subj => {
    const totalQ = getSubjectTotalQuestions(subj.code);
    const opt = document.createElement('option');
    opt.value = subj.code;
    if (totalQ > 0) {
      liveCount++;
      opt.textContent = `✅ Sem ${subj.semester} • ${subj.code} — ${subj.title} (${totalQ} MCQs)`;
    } else {
      soonCount++;
      opt.textContent = `⏳ Sem ${subj.semester} • ${subj.code} — ${subj.title} (Coming Soon)`;
      opt.disabled = true;
    }
    dom.studentSubject.appendChild(opt);
  });

  if (prevSelected && filtered.some(s => s.code === prevSelected && getSubjectTotalQuestions(s.code) > 0)) {
    dom.studentSubject.value = prevSelected;
  } else {
    dom.studentSubject.value = '';
  }

  if (dom.subjectHint) {
    dom.subjectHint.textContent = `${liveCount} live subject(s) ready with MCQs` + (soonCount > 0 ? ` • ${soonCount} coming soon` : '');
  }
  if (dom.subjectError) dom.subjectError.textContent = '';

  populateUnitDropdown();
}

function populateUnitDropdown() {
  if (!dom.studentUnit) return;
  const code = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  const prevUnit = dom.studentUnit.value;

  if (!code) {
    dom.studentUnit.innerHTML = '<option value="">— Select Subject First —</option>';
    updateUnitPreview();
    return;
  }

  const subj = getSubjectByCode(code);
  const unitsMeta = (subj && subj.units) ? subj.units : {};
  const totalQ = getSubjectTotalQuestions(code);

  dom.studentUnit.innerHTML = '<option value="">— Select Unit —</option>';

  ALL_UNIT_KEYS.forEach(uKey => {
    const uMeta = unitsMeta[uKey] || { title: UNIT_ROMAN[uKey], topics: '' };
    const uCount = getSubjectUnitQuestions(code, uKey).length;
    const opt = document.createElement('option');
    opt.value = uKey;
    opt.textContent = `${UNIT_ROMAN[uKey]} — ${uMeta.title} (${uCount} MCQs)`;
    if (uCount === 0) opt.disabled = true;
    dom.studentUnit.appendChild(opt);
  });

  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  const drawLimit = Math.min(QUIZ_QUESTION_LIMIT, totalQ);
  allOpt.textContent = `All Units Combined (Unit I–V — ${totalQ} MCQs, Picks ${drawLimit} Random)`;
  if (totalQ === 0) allOpt.disabled = true;
  dom.studentUnit.appendChild(allOpt);

  if (prevUnit && (prevUnit === 'all' || ALL_UNIT_KEYS.includes(prevUnit))) {
    const matchOpt = Array.from(dom.studentUnit.options).find(o => o.value === prevUnit && !o.disabled);
    dom.studentUnit.value = matchOpt ? prevUnit : '';
  } else {
    dom.studentUnit.value = '';
  }

  if (dom.unitError) dom.unitError.textContent = '';
  updateUnitPreview();
}

function updateUnitPreview() {
  const code = dom.studentSubject ? dom.studentSubject.value.trim() : '';
  const uVal = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  const subj = getSubjectByCode(code);

  if (!code || !subj || !uVal) {
    if (dom.unitSyllabusPreview) dom.unitSyllabusPreview.style.display = 'none';
    if (dom.quizInfoNotice) {
      dom.quizInfoNotice.innerHTML = '📋 <strong>Quiz Format:</strong> Up to 50 random questions per attempt (1 min/question). Passing marks: <strong>40%</strong>.';
    }
    return;
  }

  const unitKeys = uVal === 'all' ? [...ALL_UNIT_KEYS] : [uVal];
  const poolCount = getPoolCountForSelection(code, unitKeys);
  const quizCount = Math.min(QUIZ_QUESTION_LIMIT, poolCount);

  if (dom.quizInfoNotice) {
    dom.quizInfoNotice.innerHTML = `📋 <strong>Quiz Format:</strong> <strong>${quizCount}</strong> random MCQ(s) from selected pool (${poolCount} total available). Time limit: <strong>${quizCount} minutes</strong>. Passing marks: <strong>40%</strong>.`;
  }

  if (!dom.unitSyllabusPreview) return;

  if (uVal === 'all') {
    const unitLines = ALL_UNIT_KEYS.map(k => {
      const m = (subj.units && subj.units[k]) || { title: UNIT_ROMAN[k] };
      return `${UNIT_ROMAN[k]}: ${m.title}`;
    }).join(' • ');
    dom.unitSyllabusPreview.innerHTML = `
      <div class="preview-title">
        <span>📚 ${escapeHtml(subj.code)} — ${escapeHtml(subj.title)} (All Units)</span>
        <span class="preview-count-badge">${quizCount} Random from ${poolCount} MCQs</span>
      </div>
      <div class="preview-topics">${escapeHtml(unitLines)}</div>
    `;
  } else {
    const m = (subj.units && subj.units[uVal]) || { title: UNIT_ROMAN[uVal], topics: '' };
    dom.unitSyllabusPreview.innerHTML = `
      <div class="preview-title">
        <span>📖 ${UNIT_ROMAN[uVal]} — ${escapeHtml(m.title)}</span>
        <span class="preview-count-badge">${poolCount} MCQs Ready</span>
      </div>
      ${m.topics ? `<div class="preview-topics"><strong>Syllabus Topics:</strong> ${escapeHtml(m.topics)}</div>` : ''}
    `;
  }
  dom.unitSyllabusPreview.style.display = 'block';
}

function getSelectedUnits() {
  const val = dom.studentUnit ? dom.studentUnit.value.trim() : '';
  if (!val) return [];
  if (val === 'all') return [...ALL_UNIT_KEYS];
  return ALL_UNIT_KEYS.includes(val) ? [val] : [];
}

function getSelectedSubjectLabel() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const subj = getSubjectByCode(code);
  const title = state.selectedSubjectTitle || (subj ? subj.title : 'Front-End Web Development');
  const prefix = code ? `${code} — ${title}` : title;
  const units = state.selectedUnits || [];
  if (units.length === ALL_UNIT_KEYS.length) {
    return `${prefix} (All Units I–V)`;
  }
  if (units.length === 1) {
    const uKey = units[0];
    const uMeta = subj && subj.units && subj.units[uKey];
    const uTitle = uMeta ? uMeta.title : UNIT_ROMAN[uKey];
    return `${prefix} • ${UNIT_ROMAN[uKey]}: ${uTitle}`;
  }
  if (units.length > 0) {
    return `${prefix} (${units.map(u => UNIT_ROMAN[u] || u).join(', ')})`;
  }
  return prefix;
}

function getSelectedUnitShortLabel() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const units = state.selectedUnits || [];
  if (units.length === ALL_UNIT_KEYS.length) return `${code} • All Units (I–V)`;
  if (units.length > 0) return `${code} • ${units.map(u => UNIT_ROMAN[u] || u).join(', ')}`;
  return code;
}

function buildPool() {
  const code = state.selectedSubjectCode || (dom.studentSubject ? dom.studentSubject.value.trim() : '') || 'CS31105';
  const selected = (state.selectedUnits && state.selectedUnits.length)
    ? state.selectedUnits
    : getSelectedUnits();
  const unitKeys = selected.length ? selected : [...ALL_UNIT_KEYS];

  const seen = new Set();
  const all = [];
  unitKeys.forEach(unitKey => {
    getSubjectUnitQuestions(code, unitKey).forEach(item => {
      const key = (item.q || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        all.push(item);
      }
    });
  });
  const shuffled = shuffle(all);
  return shuffled.slice(0, Math.min(QUIZ_QUESTION_LIMIT, shuffled.length));
}

/* ════════════════════════════════════════════════════════════
   8B. ANTI-CHEATING (TAB SWITCH DETECTION & FULLSCREEN)
════════════════════════════════════════════════════════════ */
let lastTabSwitchTime = 0;
let cheatingToastTimeout = null;

function handleTabSwitch() {
  if (!state.isQuizActive) return;
  const now = Date.now();
  if (now - lastTabSwitchTime < 1500) return; // Debounce 1.5s
  lastTabSwitchTime = now;

  state.tabSwitchCount++;
  showCheatingToast(`⚠️ Warning (${state.tabSwitchCount}): Tab switch detected! Your activity is logged for Prof. Ankush.`);
  saveActiveQuizSession();
}

function showCheatingToast(msg) {
  if (!dom.cheatingWarningToast) return;
  if (dom.cheatingToastText) dom.cheatingToastText.textContent = msg;
  dom.cheatingWarningToast.style.display = 'flex';
  if (cheatingToastTimeout) clearTimeout(cheatingToastTimeout);
  cheatingToastTimeout = setTimeout(() => {
    if (dom.cheatingWarningToast) dom.cheatingWarningToast.style.display = 'none';
  }, 4000);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
    if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '⛶ Exit Fullscreen';
  } else {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.textContent = '⛶ Fullscreen';
  }
}

/* ════════════════════════════════════════════════════════════
   8C. AUTO-SAVE & RESUME QUIZ PROGRESS
════════════════════════════════════════════════════════════ */
const QUIZ_SESSION_KEY = 'crazycoding_active_quiz_session';

function saveActiveQuizSession() {
  if (!state.isQuizActive || !state.questions.length) return;
  try {
    const sessionData = {
      studentName: state.studentName,
      studentPhone: state.studentPhone,
      studentQuid: state.studentQuid,
      studentSection: state.studentSection,
      selectedSemester: state.selectedSemester,
      selectedTrack: state.selectedTrack,
      selectedSubjectCode: state.selectedSubjectCode,
      selectedSubjectTitle: state.selectedSubjectTitle,
      selectedUnits: state.selectedUnits,
      questions: state.questions,
      currentIndex: state.currentIndex,
      userAnswers: state.userAnswers,
      markedForReview: state.markedForReview,
      visitedQuestions: state.visitedQuestions,
      totalSeconds: state.totalSeconds,
      secondsLeft: state.secondsLeft,
      tabSwitchCount: state.tabSwitchCount,
      timestamp: Date.now()
    };
    localStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify(sessionData));
  } catch (e) {}
}

function clearActiveQuizSession() {
  try {
    localStorage.removeItem(QUIZ_SESSION_KEY);
    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';
  } catch (e) {}
}

function checkActiveQuizSession() {
  try {
    const raw = localStorage.getItem(QUIZ_SESSION_KEY);
    if (!raw) {
      if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';
      return;
    }
    const session = JSON.parse(raw);
    if (!session || !session.questions || !session.questions.length) {
      clearActiveQuizSession();
      return;
    }
    const answered = (session.userAnswers || []).filter(a => a !== null).length;
    const total = session.questions.length;
    const subjLabel = session.selectedSubjectCode ? ` • ${session.selectedSubjectCode}` : '';
    if (dom.resumeQuizInfo) {
      dom.resumeQuizInfo.textContent = `Candidate: ${session.studentName || 'Student'} (Sec ${session.studentSection || 'I'}${subjLabel}) • ${answered}/${total} questions answered • ${formatTime(session.secondsLeft || 0)} left`;
    }
    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'block';
  } catch (e) {
    clearActiveQuizSession();
  }
}

function resumeActiveQuizSession() {
  try {
    const raw = localStorage.getItem(QUIZ_SESSION_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    state.studentName = s.studentName || '';
    state.studentPhone = s.studentPhone || '';
    state.studentQuid = s.studentQuid || '';
    state.studentSection = s.studentSection || '';
    state.selectedSemester = s.selectedSemester || 'ALL';
    state.selectedTrack = s.selectedTrack || 'ALL';
    state.selectedSubjectCode = s.selectedSubjectCode || 'CS31105';
    state.selectedSubjectTitle = s.selectedSubjectTitle || 'Front-End Web Development';
    state.selectedUnits = s.selectedUnits || [];
    state.questions = s.questions || [];
    state.currentIndex = s.currentIndex || 0;
    state.userAnswers = s.userAnswers || [];
    state.markedForReview = s.markedForReview || [];
    state.visitedQuestions = s.visitedQuestions || [];
    const fallbackSecs = (state.questions.length || QUIZ_QUESTION_LIMIT) * 60;
    state.totalSeconds = s.totalSeconds || fallbackSecs;
    state.secondsLeft = s.secondsLeft !== undefined ? s.secondsLeft : fallbackSecs;
    state.tabSwitchCount = s.tabSwitchCount || 0;
    state.isQuizActive = true;
    state.navDirection = 'pop';
    state.celebratedMilestones = {};
    const resumedAnswered = (state.userAnswers || []).filter(a => a !== null).length;
    state.combo = resumedAnswered;
    state.xp = resumedAnswered * 50;

    if (dom.quizMetaName) {
      dom.quizMetaName.textContent = `👤 ${state.studentName} | Sec: ${state.studentSection}`;
    }
    if (dom.quizMetaTopic) {
      dom.quizMetaTopic.textContent = `📖 ${getSelectedUnitShortLabel()} — ${state.questions.length} Questions`;
    }

    if (dom.resumeQuizBanner) dom.resumeQuizBanner.style.display = 'none';

    buildNavGrid();
    updateVibeHud(false);
    updateGameHud(false);
    renderQuestion();
    startTimer();
    showScreen('quiz');
  } catch (err) {
    alert('❌ Could not restore session. Starting fresh quiz.');
    clearActiveQuizSession();
  }
}

/* ════════════════════════════════════════════════════════════
   8D. OFFICIAL CERTIFICATE GENERATION & PRINTING
════════════════════════════════════════════════════════════ */
function openCertificateModal() {
  let correct = 0;
  state.questions.forEach((q, i) => {
    if (state.userAnswers[i] === q.correct) correct++;
  });
  const total = state.questions.length || QUIZ_QUESTION_LIMIT;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  if (dom.certStudentName) dom.certStudentName.textContent = state.studentName || 'Student Name';
  if (dom.certSection) dom.certSection.textContent = state.studentSection || 'I';
  if (dom.certQuid) dom.certQuid.textContent = state.studentQuid || 'QUID-101';
  if (dom.certExamTitle) dom.certExamTitle.textContent = getSelectedSubjectLabel();
  if (dom.certTotalQ) dom.certTotalQ.textContent = total;
  if (dom.certScore) dom.certScore.textContent = `${correct} / ${total}`;
  if (dom.certPercent) dom.certPercent.textContent = `${pct}%`;
  if (dom.certDate) {
    dom.certDate.textContent = new Date().toLocaleDateString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }
  if (dom.certHash) {
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    dom.certHash.textContent = `CC-${new Date().getFullYear()}-${randomHex}`;
  }

  if (dom.certificateModal) dom.certificateModal.classList.add('active', 'open');
}

function closeCertificateModal() {
  if (dom.certificateModal) dom.certificateModal.classList.remove('active', 'open');
}

function printCertificate() {
  window.print();
}

/* ════════════════════════════════════════════════════════════
   9.  START QUIZ
════════════════════════════════════════════════════════════ */
function startQuiz() {
  unlockQuizAudio();
  clearTimeout(_autoNextTimer);
  const pool = buildPool();

  // Randomise option order per question
  state.questions = pool.map(q => {
    const indices    = shuffle([0, 1, 2, 3]);
    const newOptions = indices.map(i => q.options[i]);
    const newCorrect = indices.indexOf(q.correct);
    return { q: q.q, options: newOptions, correct: newCorrect, explanation: q.explanation };
  });

  state.currentIndex     = 0;
  state.userAnswers      = new Array(state.questions.length).fill(null);
  state.markedForReview  = new Array(state.questions.length).fill(false);
  state.visitedQuestions = new Array(state.questions.length).fill(false);
  state.visitedQuestions[0] = true;

  // 1 min per question  
  state.totalSeconds = state.questions.length * 60;
  state.secondsLeft  = state.totalSeconds;

  state.isQuizActive   = true;
  state.tabSwitchCount = 0;
  state.navDirection   = 'pop';
  state.celebratedMilestones = {};
  state.xp             = 0;
  state.combo          = 0;

  dom.quizMetaName.textContent = `\u{1f464} ${state.studentName} | Sec: ${state.studentSection}`;
  if (dom.quizMetaTopic) {
    dom.quizMetaTopic.textContent = `📖 ${getSelectedUnitShortLabel()} — ${state.questions.length} Questions`;
  }

  saveActiveQuizSession();
  buildNavGrid();
  updateVibeHud(false);
  updateGameHud(false);
  renderQuestion();
  startTimer();
  showScreen('quiz');
  triggerRoundStartSplash(state.questions.length);
}

/* ════════════════════════════════════════════════════════════
   10.  QUIZ SCREEN RENDERING & GEN-Z INTERACTIVE FX
════════════════════════════════════════════════════════════ */
let _ccqAudioCtx = null;
let _autoNextTimer = null;

function isSoundEnabled() {
  return localStorage.getItem('ccq-sound') !== 'false';
}

function isAutoNextEnabled() {
  return localStorage.getItem('ccq-autonext') !== 'false';
}

function initAutoNextMode() {
  if (!dom.btnToggleAutoNext) return;
  const on = isAutoNextEnabled();
  dom.btnToggleAutoNext.textContent = on ? '⚡ Auto: ON' : '⏸️ Auto: OFF';
  dom.btnToggleAutoNext.classList.toggle('auto-on', on);
}

function toggleAutoNextMode() {
  const next = !isAutoNextEnabled();
  localStorage.setItem('ccq-autonext', next ? 'true' : 'false');
  initAutoNextMode();
  playQuizSfx('nav');
}

function triggerHaptic(pattern = 18) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Ignore vibration errors cleanly
  }
}

function unlockQuizAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_ccqAudioCtx) _ccqAudioCtx = new Ctx();
    if (_ccqAudioCtx.state === 'suspended') _ccqAudioCtx.resume().catch(() => {});
  } catch (e) {}
}

function initSoundMode() {
  if (!dom.btnToggleSound) return;
  const on = isSoundEnabled();
  dom.btnToggleSound.textContent = on ? '🔊 SFX' : '🔇 Muted';
  dom.btnToggleSound.classList.toggle('muted', !on);
}

function toggleSoundMode() {
  const next = !isSoundEnabled();
  localStorage.setItem('ccq-sound', next ? 'true' : 'false');
  initSoundMode();
  if (next) playQuizSfx('select');
}

function playQuizSfx(kind, stepHint = 0) {
  if (!isSoundEnabled()) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!_ccqAudioCtx) _ccqAudioCtx = new Ctx();
    if (_ccqAudioCtx.state === 'suspended') _ccqAudioCtx.resume().catch(() => {});
    const now = _ccqAudioCtx.currentTime;

    const tone = (freq, start, dur, vol = 0.14, type = 'sine', endFreq = null) => {
      const osc = _ccqAudioCtx.createOscillator();
      const gain = _ccqAudioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      }
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(_ccqAudioCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'select') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5];
      const base = notes[stepHint % notes.length];
      // Arcade bass pop + ascending coin lock-in chime
      tone(190, now, 0.075, 0.16, 'sine', 85);
      tone(base, now + 0.008, 0.085, 0.14, 'triangle');
      tone(base * 1.5, now + 0.048, 0.12, 0.13, 'triangle');
      if ((state.combo || 0) >= 5) {
        tone(base * 2, now + 0.09, 0.13, 0.08, 'sine');
      }
    } else if (kind === 'nav') {
      tone(420, now, 0.055, 0.08, 'triangle', 600);
    } else if (kind === 'mark') {
      tone(523.25, now, 0.08, 0.11, 'triangle');
      tone(783.99, now + 0.055, 0.12, 0.11, 'triangle');
    } else if (kind === 'milestone') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => tone(f, now + idx * 0.055, 0.17, 0.14, 'triangle'));
    } else if (kind === 'pass') {
      [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, idx) => tone(f, now + idx * 0.065, 0.25, 0.15, 'triangle'));
    }
  } catch (e) {
    // Ignore audio context restriction errors gracefully
  }
}

function formatQuestionMarkup(rawText) {
  const text = typeof rawText === 'string' ? rawText : '';
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines.length >= 2) {
    const first = lines[0].trim();
    const rest = lines.slice(1).join('\n').trim();
    const looksLikeCode =
      /[{};()=>\[\]#]|print\(|console\.log|SELECT\s|INSERT\s|UPDATE\s|CREATE\s|def\s|class\s|int\s|void\s|for\s*\(|while\s*\(|if\s*\(|import\s|return\s|<\w+/.test(rest) ||
      lines.slice(1).some(l => /^\s{2,}/.test(l));
    if (rest && (looksLikeCode || lines.length >= 3)) {
      return (
        `<div class="question-prompt-line">${escapeHtml(first)}</div>` +
        `<div class="code-snippet-box"><div class="code-snippet-chrome"><div class="code-snippet-dots"><span></span><span></span><span></span></div><span class="code-snippet-tag">Code / Trace</span></div><pre><code>${escapeHtml(rest)}</code></pre></div>`
      );
    }
  }
  return `<div class="question-prompt-line">${escapeHtml(text)}</div>`;
}

function updateVibeHud(shouldBump = false) {
  if (!dom.quizVibePill) return;
  const total = state.questions.length || 1;
  const answered = state.userAnswers.filter(a => a !== null).length;
  const pct = Math.round((answered / total) * 100);

  let label = '⚡ Flow Mode';
  let cls = 'vibe-pill';
  if (answered >= total && total > 0) {
    label = '👑 All Locked! Ready';
    cls = 'vibe-pill vibe-god';
  } else if (pct >= 75) {
    label = `🚀 Final Boss (${answered}/${total})`;
    cls = 'vibe-pill vibe-god';
  } else if (pct >= 50) {
    label = `💎 Halfway Beast (${answered}/${total})`;
    cls = 'vibe-pill vibe-hot';
  } else if (answered >= 10) {
    label = `🔥 On Fire (${answered}x)`;
    cls = 'vibe-pill vibe-hot';
  } else if (answered >= 3) {
    label = `⚡ Cooking (${answered}x)`;
  }

  dom.quizVibePill.textContent = label;
  dom.quizVibePill.className = cls;
  if (shouldBump) {
    void dom.quizVibePill.offsetWidth;
    dom.quizVibePill.classList.add('vibe-bump');
  }
}

function spawnFloatingFx(xPct, yPct, label, isMilestone = false) {
  if (!dom.quizFxLayer) return;
  const el = document.createElement('span');
  el.className = 'fx-floater' + (isMilestone ? ' fx-milestone' : '');
  el.style.left = Math.max(12, Math.min(88, xPct)) + '%';
  el.style.top  = Math.max(15, Math.min(85, yPct)) + '%';
  el.textContent = label;
  dom.quizFxLayer.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function spawnMilestoneSparks(originXPct = 50, originYPct = 25, count = 14, maxSpread = 48) {
  if (!dom.quizFxLayer) return;
  const colors = ['#f95721', '#ec4899', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
  for (let s = 0; s < count; s++) {
    const spark = document.createElement('span');
    spark.className = 'fx-spark';
    const angle = (Math.PI * 2 * s) / count + (Math.random() * 0.28);
    const dist = 24 + Math.random() * maxSpread;
    spark.style.left = originXPct + '%';
    spark.style.top = originYPct + '%';
    spark.style.backgroundColor = colors[s % colors.length];
    if (spark.style && typeof spark.style.setProperty === 'function') {
      spark.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      spark.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
    }
    dom.quizFxLayer.appendChild(spark);
    setTimeout(() => spark.remove(), 760);
  }
}

function renderQuestion() {
  const idx   = state.currentIndex;
  const q     = state.questions[idx];
  const total = state.questions.length;
  state.questionOpenedAt = Date.now();

  if (dom.questionPanel) {
    dom.questionPanel.classList.remove('q-animate', 'q-slide-next', 'q-slide-prev');
    void dom.questionPanel.offsetWidth;
    const animClass = state.navDirection === 'next'
      ? 'q-slide-next'
      : (state.navDirection === 'prev' ? 'q-slide-prev' : 'q-animate');
    dom.questionPanel.classList.add(animClass);
  }

  dom.questionCount.textContent = `Question ${idx + 1} of ${total}`;
  dom.questionText.innerHTML    = formatQuestionMarkup(q.q);
  dom.markBadge.classList.toggle('hidden', !state.markedForReview[idx]);

  const labels = ['A', 'B', 'C', 'D'];
  dom.optionsList.innerHTML = '';
  q.options.forEach((opt, i) => {
    const li = document.createElement('li');
    const isSel = state.userAnswers[idx] === i;
    li.className = 'option-item opt-enter' + (isSel ? ' selected' : '');
    li.style.animationDelay = `${i * 42}ms`;
    li.setAttribute('role', 'radio');
    li.setAttribute('aria-checked', isSel ? 'true' : 'false');
    li.setAttribute('tabindex', '0');
    li.innerHTML = `<span class="option-label">${labels[i]}</span><span>${escapeHtml(opt)}</span>`;
    li.addEventListener('click', evt => selectOption(i, evt));
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOption(i); } });
    dom.optionsList.appendChild(li);
  });

  dom.btnPrev.disabled = idx === 0;
  dom.btnNext.textContent = idx === total - 1 ? 'Review \u2192' : 'Next \u2192';

  updateStats();
  updateNavGrid();
}

function updateGameHud(shouldBounce = false) {
  if (dom.gameXpCounter) {
    dom.gameXpCounter.textContent = `⚡ ${state.xp || 0} XP`;
    if (shouldBounce) {
      dom.gameXpCounter.classList.remove('hud-pop');
      void dom.gameXpCounter.offsetWidth;
      dom.gameXpCounter.classList.add('hud-pop');
    }
  }
  if (dom.gameComboMeter) {
    const combo = state.combo || 0;
    dom.gameComboMeter.textContent = combo >= 5 ? `🔥 x${combo} MAX COMBO` : `🔥 x${combo} COMBO`;
    dom.gameComboMeter.classList.toggle('combo-blaze', combo >= 3);
    if (shouldBounce) {
      dom.gameComboMeter.classList.remove('hud-pop');
      void dom.gameComboMeter.offsetWidth;
      dom.gameComboMeter.classList.add('hud-pop');
    }
  }
}

function triggerRoundStartSplash(totalQs) {
  if (!dom.gameRoundBanner) return;
  const core = dom.gameRoundBanner.querySelector ? dom.gameRoundBanner.querySelector('.round-banner-core') : null;
  if (core) core.textContent = `⚔️ ARENA UNLOCKED • ${totalQs} MCQs • LET'S COOK!`;
  dom.gameRoundBanner.classList.remove('hidden', 'play-splash');
  void dom.gameRoundBanner.offsetWidth;
  dom.gameRoundBanner.classList.add('play-splash');
  playQuizSfx('milestone');
  setTimeout(() => {
    if (dom.gameRoundBanner) dom.gameRoundBanner.classList.add('hidden');
  }, 1700);
}

function showWaveBanner(msg) {
  if (!dom.gameMilestoneBanner) return;
  dom.gameMilestoneBanner.textContent = msg;
  dom.gameMilestoneBanner.classList.remove('hidden');
  if (dom.questionPanel) {
    dom.questionPanel.classList.remove('arcade-crit-shake');
    void dom.questionPanel.offsetWidth;
    dom.questionPanel.classList.add('arcade-crit-shake');
  }
  setTimeout(() => {
    if (dom.gameMilestoneBanner) dom.gameMilestoneBanner.classList.add('hidden');
  }, 2400);
}

function selectOption(i, clickEvt = null) {
  unlockQuizAudio();
  clearTimeout(_autoNextTimer);
  const idx = state.currentIndex;
  const wasUnanswered = state.userAnswers[idx] === null;
  state.userAnswers[idx] = i;

  let isFastPick = false;
  let xpGain = 50;
  if (wasUnanswered) {
    state.combo = (state.combo || 0) + 1;
    isFastPick = !!(state.questionOpenedAt && (Date.now() - state.questionOpenedAt) <= 8000);
    const comboBonus = state.combo >= 5 ? 25 : 0;
    const speedBonus = isFastPick ? 25 : 0;
    xpGain = 50 + comboBonus + speedBonus;
    state.xp = (state.xp || 0) + xpGain;
  }

  const items = dom.optionsList ? dom.optionsList.querySelectorAll('.option-item') : [];
  items.forEach((li, optIdx) => {
    const selected = optIdx === i;
    li.classList.remove('option-game-burst');
    li.classList.toggle('selected', selected);
    li.setAttribute('aria-checked', selected ? 'true' : 'false');
    if (selected && dom.questionPanel) {
      void li.offsetWidth;
      li.classList.add('option-game-burst');
      setTimeout(() => li.classList.remove('option-game-burst'), 480);

      const beam = document.createElement('span');
      beam.className = 'option-beam';
      li.appendChild(beam);
      setTimeout(() => beam.remove(), 520);

      const ripple = document.createElement('span');
      ripple.className = 'option-ripple';
      const rect = typeof li.getBoundingClientRect === 'function' ? li.getBoundingClientRect() : { left: 0, top: 0, width: 300, height: 48 };
      const rx = clickEvt && clickEvt.clientX ? (clickEvt.clientX - rect.left) : rect.width * 0.35;
      const ry = clickEvt && clickEvt.clientY ? (clickEvt.clientY - rect.top)  : rect.height * 0.5;
      ripple.style.left = rx + 'px';
      ripple.style.top  = ry + 'px';
      li.appendChild(ripple);
      setTimeout(() => ripple.remove(), 560);

      const panelRect = typeof dom.questionPanel.getBoundingClientRect === 'function'
        ? dom.questionPanel.getBoundingClientRect()
        : { left: 0, top: 0, width: 600, height: 400 };
      const tapX = clickEvt && clickEvt.clientX ? clickEvt.clientX - panelRect.left : (rect.left - panelRect.left + rect.width * 0.45);
      const tapY = clickEvt && clickEvt.clientY ? clickEvt.clientY - panelRect.top  : (rect.top - panelRect.top + rect.height * 0.5);
      const xPct = panelRect.width > 0 ? (tapX / panelRect.width) * 100 : 50;
      const yPct = panelRect.height > 0 ? (tapY / panelRect.height) * 100 : 55;
      const answeredCount = state.userAnswers.filter(a => a !== null).length;

      if (wasUnanswered && answeredCount > 0 && answeredCount % 10 === 0 && !state.celebratedMilestones[answeredCount]) {
        state.celebratedMilestones[answeredCount] = true;
        spawnFloatingFx(50, 22, `🔥 WAVE ${answeredCount} CLEAR! +${xpGain} XP`, true);
        spawnMilestoneSparks(50, 24, 18, 60);
        playQuizSfx('milestone');
        triggerHaptic([24, 35, 30]);
        const waveLabels = {
          10: '⚔️ WAVE 10 CLEAR — WARMED UP!',
          20: '🔥 20 LOCKED IN — DOUBLE STREAK!',
          30: '💎 30 DOWN — BOSS LEVEL PACE!',
          40: '🚨 FINAL WAVE — 10 LEFT!',
          50: '👑 ALL 50 LOCKED — READY TO SUBMIT!',
        };
        showWaveBanner(waveLabels[answeredCount] || `🔥 ${answeredCount} QUESTIONS CLEARED!`);
        if (dom.progressBar) {
          dom.progressBar.classList.add('milestone-pop');
          setTimeout(() => dom.progressBar && dom.progressBar.classList.remove('milestone-pop'), 900);
        }
      } else {
        const popLabel = isFastPick
          ? `⚡ FAST +${xpGain} XP!`
          : (state.combo >= 5 ? `+${xpGain} XP • x${state.combo} 🔥` : `+${xpGain} XP ⚡`);
        spawnFloatingFx(xPct, yPct, popLabel, isFastPick);
        spawnMilestoneSparks(xPct, yPct, isFastPick ? 12 : 8, 34);
        playQuizSfx('select', answeredCount);
        triggerHaptic(18);
      }
    }
  });

  updateVibeHud(wasUnanswered);
  updateGameHud(wasUnanswered);
  updateStats();
  updateNavGrid();
  saveActiveQuizSession();

  if (isAutoNextEnabled() && state.isQuizActive && idx < state.questions.length - 1) {
    _autoNextTimer = setTimeout(() => {
      if (state.isQuizActive && state.currentIndex === idx) {
        goTo(idx + 1);
      }
    }, 560);
  }
}

function goTo(index) {
  clearTimeout(_autoNextTimer);
  if (index < 0 || index >= state.questions.length) return;
  state.navDirection = index > state.currentIndex ? 'next' : (index < state.currentIndex ? 'prev' : 'pop');
  state.visitedQuestions[index] = true;
  state.currentIndex = index;
  playQuizSfx('nav');
  renderQuestion();
  saveActiveQuizSession();
}

function toggleMark() {
  clearTimeout(_autoNextTimer);
  const idx = state.currentIndex;
  state.markedForReview[idx] = !state.markedForReview[idx];
  playQuizSfx('mark');
  if (state.markedForReview[idx]) spawnFloatingFx(82, 14, '🔖 Marked', false);
  dom.markBadge.classList.toggle('hidden', !state.markedForReview[idx]);
  updateStats();
  updateNavGrid();
  saveActiveQuizSession();
}

function updateStats() {
  const total      = state.questions.length;
  const answered   = state.userAnswers.filter(a => a !== null).length;
  const unanswered = total - answered;
  const marked     = state.markedForReview.filter(Boolean).length;
  if (dom.statAnswered)   dom.statAnswered.textContent   = `Answered: ${answered}`;
  if (dom.statUnanswered) dom.statUnanswered.textContent = `Unanswered: ${unanswered}`;
  if (dom.statMarked)     dom.statMarked.textContent     = `Marked: ${marked}`;
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  if (dom.progressBar) {
    dom.progressBar.style.width = pct + '%';
    dom.progressBar.setAttribute('aria-valuenow', pct);
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('#progressNodes .progress-node').forEach(node => {
      const targetPct = parseInt(node.getAttribute('data-pct') || '0', 10);
      node.classList.toggle('reached', pct >= targetPct && total > 0);
    });
  }
}

function buildNavGrid() {
  dom.navGrid.innerHTML = '';
  state.questions.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.textContent = i + 1;
    btn.addEventListener('click', () => goTo(i));
    dom.navGrid.appendChild(btn);
  });
}

function updateNavGrid() {
  dom.navGrid.querySelectorAll('.nav-btn').forEach((btn, i) => {
    btn.className = 'nav-btn';
    if (i === state.currentIndex)       btn.classList.add('active-q');
    if (state.userAnswers[i] !== null)  btn.classList.add('answered');
    else if (state.visitedQuestions[i]) btn.classList.add('unanswered');
    if (state.markedForReview[i])       btn.classList.add('marked');
  });
}

/* ════════════════════════════════════════════════════════════
   11.  TIMER
════════════════════════════════════════════════════════════ */
function startTimer() {
  clearInterval(state.timerInterval);
  dom.timerDisplay.classList.remove('warn', 'timer-urgent');
  updateTimerDisplay();
  state.timerInterval = setInterval(() => {
    state.secondsLeft--;
    updateTimerDisplay();
    if (state.secondsLeft % 10 === 0) saveActiveQuizSession();
    if (state.secondsLeft <= 60) dom.timerDisplay.classList.add('warn');
    if (state.secondsLeft <= 0) { clearInterval(state.timerInterval); submitQuiz(true); }
  }, 1000);
}

function updateTimerDisplay() {
  const secs = Math.max(0, state.secondsLeft);
  dom.timerDisplay.textContent = '\u23f1 ' + formatTime(secs);
  dom.timerDisplay.classList.toggle('timer-urgent', state.isQuizActive && secs > 0 && secs <= 120);
}

/* ════════════════════════════════════════════════════════════
   12.  MODAL
════════════════════════════════════════════════════════════ */
function showSubmitModal() {
  const total      = state.questions.length;
  const answered   = state.userAnswers.filter(a => a !== null).length;
  const unanswered = total - answered;
  const marked     = state.markedForReview.filter(Boolean).length;
  dom.modalBody.innerHTML = `
    <p>Are you sure you want to submit your quiz?</p>
    <div class="modal-summary">
      <div class="summary-chip chip-answered"><span>${answered}</span> answered</div>
      <div class="summary-chip chip-unanswered"><span>${unanswered}</span> unanswered</div>
      <div class="summary-chip chip-marked"><span>${marked}</span> marked</div>
    </div>
    ${unanswered > 0 ? '<p class="modal-warn-text">\u26a0\ufe0f You still have unanswered questions.</p>' : ''}
  `;
  dom.submitModal.classList.add('active');
  dom.submitModal.classList.add('open');
  dom.btnModalConfirm.focus();
}

function hideSubmitModal() {
  dom.submitModal.classList.remove('active');
  dom.submitModal.classList.remove('open');
}

/* ════════════════════════════════════════════════════════════
   13.  SUBMIT
════════════════════════════════════════════════════════════ */
function submitQuiz(autoSubmit = false) {
  clearTimeout(_autoNextTimer);
  state.isQuizActive = false;
  clearInterval(state.timerInterval);
  hideSubmitModal();
  clearActiveQuizSession();

  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }

  state.timeTakenSec = state.totalSeconds - Math.max(0, state.secondsLeft);

  let correct = 0, incorrect = 0, unattempted = 0;
  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    if (ans === null) unattempted++;
    else if (ans === q.correct) correct++;
    else incorrect++;
  });

  const total  = state.questions.length;
  const pct    = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = pct >= 40;

  // Save to local spreadsheet database & auto-sync to Google Sheet
  saveToLocalSpreadsheet(total, correct, incorrect, unattempted, pct, passed);
  sendToGoogleSheet(total, correct, incorrect, unattempted, pct, passed);

  renderResult(total, correct, incorrect, unattempted, pct, passed);
  showScreen('result');

  if (autoSubmit) alert('\u23f0 Time is up! Quiz auto-submitted.');
}

/* ════════════════════════════════════════════════════════════
   14.  RESULT SCREEN
════════════════════════════════════════════════════════════ */
function renderResult(total, correct, incorrect, unattempted, pct, passed) {
  dom.resultPassFail.textContent = passed ? '\u2705 PASSED' : '\u274c FAILED';
  dom.resultPassFail.className   = 'passfail-badge ' + (passed ? 'pass' : 'fail');

  if (dom.gameRankStamp) {
    let rankText = 'TRY AGAIN';
    let rankCls = 'game-rank-stamp rank-fail';
    if (pct >= 90)      { rankText = 'S+ RANK'; rankCls = 'game-rank-stamp rank-s'; }
    else if (pct >= 75) { rankText = 'S RANK';  rankCls = 'game-rank-stamp rank-s'; }
    else if (pct >= 60) { rankText = 'A RANK';  rankCls = 'game-rank-stamp rank-a'; }
    else if (passed)    { rankText = 'B RANK';  rankCls = 'game-rank-stamp'; }
    dom.gameRankStamp.textContent = rankText;
    dom.gameRankStamp.className = rankCls;
  }

  if (dom.resultVibeBanner) {
    let vibeMsg = '💪 Villain Arc Starts Now — Hit Retry & Cook!';
    if (pct >= 90) vibeMsg = '🐐 Certified Code Wizard — Unreal Accuracy!';
    else if (pct >= 75) vibeMsg = '🔥 Main Character Energy — Clean Performance!';
    else if (pct >= 60) vibeMsg = '⚡ Solid W — Keep Pushing to 90%+!';
    else if (passed) vibeMsg = '✅ Clutch Pass — Review Mistakes & Level Up!';
    dom.resultVibeBanner.textContent = vibeMsg;
  }

  // Animated score counter roll-up
  if (typeof requestAnimationFrame === 'function' && typeof performance !== 'undefined') {
    dom.scorePercent.textContent = '0%';
    const animStart = performance.now();
    const animDur = 680;
    const tickScore = now => {
      const t = Math.min(1, (now - animStart) / animDur);
      const eased = 1 - Math.pow(1 - t, 3);
      dom.scorePercent.textContent = Math.round(eased * pct) + '%';
      if (t < 1) requestAnimationFrame(tickScore);
      else dom.scorePercent.textContent = pct + '%';
    };
    requestAnimationFrame(tickScore);
  } else {
    dom.scorePercent.textContent = pct + '%';
  }

  const circ = 2 * Math.PI * 50;
  const dash = (pct / 100) * circ;
  const root = getComputedStyle(document.documentElement);
  dom.donutFill.style.stroke = passed
    ? root.getPropertyValue('--clr-success').trim()
    : root.getPropertyValue('--clr-danger').trim();
  setTimeout(() => {
    dom.donutFill.setAttribute('stroke-dasharray', `${dash.toFixed(2)} ${circ.toFixed(2)}`);
  }, 100);

  dom.rStudentName.textContent  = state.studentName;
  if (dom.rQuid)    dom.rQuid.textContent    = state.studentQuid;
  if (dom.rSection) dom.rSection.textContent = `Section ${state.studentSection}`;
  if (dom.rSubject) dom.rSubject.textContent = getSelectedSubjectLabel();
  dom.rTotal.textContent       = total;
  dom.rCorrect.textContent     = correct + ' (' + Math.round((correct / total) * 100) + '%)';
  dom.rIncorrect.textContent   = incorrect;
  dom.rUnattempted.textContent = unattempted;
  dom.rPercent.textContent     = pct + '% \u2014 ' + (passed ? 'Pass \U0001f389' : 'Fail \U0001f614');
  dom.rTimeTaken.textContent   = formatTime(state.timeTakenSec);

  if (dom.rTabSwitches) {
    dom.rTabSwitches.textContent = state.tabSwitchCount === 0
      ? '0 (Clean attempt ✅)'
      : `${state.tabSwitchCount} switch(es) logged ⚠️`;
    dom.rTabSwitches.style.color = state.tabSwitchCount === 0 ? 'var(--clr-success)' : 'var(--clr-danger)';
    dom.rTabSwitches.style.fontWeight = '700';
  }

  if (dom.btnDownloadCert) {
    dom.btnDownloadCert.style.display = passed ? 'inline-flex' : 'none';
  }

  // Trigger celebration confetti & fanfare if passed
  if (passed) {
    triggerConfetti();
    playQuizSfx('pass');
  }

  renderReview();
}

/** Confetti celebration effect (Pure CSS & JS) */
function triggerConfetti() {
  if (!dom.confettiContainer) return;
  dom.confettiContainer.innerHTML = '';
  const colors = ['#f95721', '#1e88e5', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 1.5) + 's';
    piece.style.animationDuration = (2.2 + Math.random() * 2) + 's';
    piece.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
    dom.confettiContainer.appendChild(piece);
  }
}

function renderReview() {
  const labels = ['A', 'B', 'C', 'D'];
  dom.reviewList.innerHTML = '';
  state.questions.forEach((q, i) => {
    const userAns   = state.userAnswers[i];
    const isCorrect = userAns === q.correct;
    const isSkipped = userAns === null;

    const item = document.createElement('div');
    item.className = 'review-item';

    const icon = document.createElement('div');
    icon.className   = 'review-status-icon';
    icon.textContent = isSkipped ? '\u2b1c' : (isCorrect ? '\u2705' : '\u274c');
    item.appendChild(icon);

    const hdr = document.createElement('div');
    hdr.className = 'review-item-header';
    hdr.innerHTML = `<div class="review-qnum">${i + 1}</div><div class="review-qtext">${formatQuestionMarkup(q.q)}</div>`;
    item.appendChild(hdr);

    const ul = document.createElement('ul');
    ul.className = 'review-options';
    q.options.forEach((opt, oi) => {
      const li = document.createElement('li');
      li.className = 'review-option';
      if (oi === q.correct) {
        li.classList.add('opt-correct');
        li.innerHTML = `\u2705 <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(Correct Answer)</em>`;
      } else if (oi === userAns && oi !== q.correct) {
        li.classList.add('opt-wrong');
        li.innerHTML = `\u274c <strong>${labels[oi]}.</strong> ${escapeHtml(opt)} <em>(Your Answer)</em>`;
      } else {
        li.classList.add('opt-neutral');
        li.innerHTML = `<strong>${labels[oi]}.</strong> ${escapeHtml(opt)}`;
      }
      ul.appendChild(li);
    });
    item.appendChild(ul);

    const meta = document.createElement('div');
    meta.className = 'review-meta';
    meta.innerHTML = `
      <span>Your Answer: <strong>${userAns !== null ? labels[userAns] + '. ' + escapeHtml(q.options[userAns]) : 'Not Attempted'}</strong></span>
      <span>Correct: <strong>${labels[q.correct]}. ${escapeHtml(q.options[q.correct])}</strong></span>`;
    item.appendChild(meta);

    if (q.explanation) {
      const exp = document.createElement('div');
      exp.className = 'review-explanation';
      exp.innerHTML = `<strong>Explanation:</strong> ${escapeHtml(q.explanation)}`;
      item.appendChild(exp);
    }
    dom.reviewList.appendChild(item);
  });
}

/* ════════════════════════════════════════════════════════════
   16.  PRINT & DOWNLOAD
════════════════════════════════════════════════════════════ */
function printResult() { window.print(); }

function downloadResult() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;
  const labels      = ['A', 'B', 'C', 'D'];

  let text = [
    '==============================================',
    '  CRAZYCODING QUIZ PRACTICE -- RESULT',
    '==============================================',
    `Quiz ID      : ${state.studentQuid}`,
    `Student      : ${state.studentName}`,
    `Section      : Section ${state.studentSection}`,
    `Phone        : ${state.studentPhone}`,
    `Subject      : ${getSelectedSubjectLabel()}`,
    `Date         : ${new Date().toLocaleString()}`,
    '----------------------------------------------',
    `Total        : ${total}`,
    `Correct      : ${correct}`,
    `Incorrect    : ${incorrect}`,
    `Unattempted  : ${unattempted}`,
    `Percentage   : ${pct}%`,
    `Result       : ${passed ? 'PASSED' : 'FAILED'}`,
    `Time Taken   : ${formatTime(state.timeTakenSec)}`,
    '==============================================',
    '         DETAILED ANSWER REVIEW',
    '==============================================',
  ].join('\r\n');

  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    text += `\r\n\r\nQ${i + 1}: ${q.q}\r\n`;
    q.options.forEach((opt, oi) => {
      const mark = oi === q.correct ? '[CORRECT]' : (oi === ans ? '[YOUR ANSWER]' : '');
      text += `  ${labels[oi]}. ${opt}  ${mark}\r\n`;
    });
    text += `Answer     : ${ans !== null ? labels[ans] + '. ' + q.options[ans] : 'Not Attempted'}\r\n`;
    text += `Explanation: ${q.explanation || 'N/A'}\r\n`;
    text += '---------------------------------------------';
  });
  text += '\r\n\r\n==============================================\r\n';
  text += 'CrazyCoding Quiz Practice\r\n';
  text += 'By Mr. Ankush | Asst. Professor, CSE\r\n';
  text += '==============================================\r\n';

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `CrazyCoding_Result_${state.studentName.replace(/\s+/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadJSONResult() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;

  const resultData = {
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    contact: "+91 9568326772",
    portal: "CrazyCoding Quiz Practice",
    subject: getSelectedSubjectLabel(),
    student: {
      name: state.studentName,
      phone: state.studentPhone,
      quid: state.studentQuid,
      section: state.studentSection
    },
    performance: {
      totalQuestions: total,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      unattempted: unattempted,
      percentage: pct,
      status: passed ? "PASSED" : "FAILED",
      timeTaken: formatTime(state.timeTakenSec),
      tabSwitches: state.tabSwitchCount || 0,
      timestamp: new Date().toLocaleString('en-IN')
    },
    detailedReview: state.questions.map((q, i) => ({
      questionNo: i + 1,
      question: q.q,
      options: q.options,
      correctOptionIndex: q.correct,
      correctOptionText: q.options[q.correct],
      studentAnswerIndex: state.userAnswers[i],
      studentAnswerText: state.userAnswers[i] !== null ? q.options[state.userAnswers[i]] : "Not Attempted",
      isCorrect: state.userAnswers[i] === q.correct,
      explanation: q.explanation
    }))
  };

  const jsonStr = JSON.stringify(resultData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `CrazyCoding_Result_${state.studentName.replace(/\s+/g, '_')}_${state.studentQuid}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ════════════════════════════════════════════════════════════
   17.  DOWNLOAD RESULT AS SPREADSHEET (CSV / EXCEL COMPATIBLE)
════════════════════════════════════════════════════════════ */
function downloadCSV() {
  const correct     = state.questions.filter((q, i) => state.userAnswers[i] === q.correct).length;
  const total       = state.questions.length;
  const incorrect   = state.questions.filter((q, i) => state.userAnswers[i] !== null && state.userAnswers[i] !== q.correct).length;
  const unattempted = state.questions.filter((q, i) => state.userAnswers[i] === null).length;
  const pct         = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed      = pct >= 40;
  const labels      = ['A', 'B', 'C', 'D'];

  // Spreadsheet Header & Summary Row
  const csvRows = [
    ['Timestamp', 'Quiz ID', 'Student Name', 'Section', 'WhatsApp Number', 'Subject', 'Total Questions', 'Correct', 'Incorrect', 'Unattempted', 'Percentage', 'Status', 'Time Taken', 'Tab Switches'],
    [
      `"${new Date().toLocaleString()}"`,
      `"${state.studentQuid}"`,
      `"${state.studentName}"`,
      `"${state.studentSection}"`,
      `"${state.studentPhone}"`,
      `"${getSelectedSubjectLabel().replace(/"/g, '""')}"`,
      total,
      correct,
      incorrect,
      unattempted,
      `"${pct}%"`,
      `"${passed ? 'PASSED' : 'FAILED'}"`,
      `"${formatTime(state.timeTakenSec)}"`,
      state.tabSwitchCount || 0
    ],
    [],
    ['--- DETAILED QUESTION REVIEW ---'],
    ['Q.No', 'Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Option', 'Your Answer', 'Status', 'Explanation']
  ];

  state.questions.forEach((q, i) => {
    const ans = state.userAnswers[i];
    const isCorrect = ans === q.correct;
    const isSkipped = ans === null;
    csvRows.push([
      i + 1,
      `"${(q.q || '').replace(/"/g, '""')}"`,
      `"${(q.options[0] || '').replace(/"/g, '""')}"`,
      `"${(q.options[1] || '').replace(/"/g, '""')}"`,
      `"${(q.options[2] || '').replace(/"/g, '""')}"`,
      `"${(q.options[3] || '').replace(/"/g, '""')}"`,
      labels[q.correct],
      ans !== null ? labels[ans] : 'Not Attempted',
      isSkipped ? 'Skipped' : (isCorrect ? 'Correct' : 'Incorrect'),
      `"${(q.explanation || 'N/A').replace(/"/g, '""')}"`
    ]);
  });

  const csvContent = '\uFEFF' + csvRows.map(row => row.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CrazyCoding_Spreadsheet_${state.studentName.replace(/\s+/g, '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Save result record to browser database for local spreadsheet view
function saveToLocalSpreadsheet(total, correct, incorrect, unattempted, pct, passed) {
  try {
    const list = JSON.parse(localStorage.getItem('crazycoding_quiz_submissions') || '[]');
    const record = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
      }),
      quid: state.studentQuid || 'N/A',
      name: state.studentName || 'Student',
      section: state.studentSection || 'I',
      phone: state.studentPhone || '+91',
      subject: getSelectedUnitShortLabel(),
      score: correct,
      total: total,
      incorrect: incorrect,
      unattempted: unattempted,
      percent: pct,
      status: passed ? 'PASSED' : 'FAILED',
      timeTaken: formatTime(state.timeTakenSec),
      tabSwitches: state.tabSwitchCount || 0
    };
    list.unshift(record);
    localStorage.setItem('crazycoding_quiz_submissions', JSON.stringify(list));

    // Auto-save to local JSON server database if running (students_database.json)
    try {
      fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      }).catch(() => {});
    } catch(e) {}
  } catch (err) {
    console.warn('Local spreadsheet save error:', err);
  }
}

// Online Google Sheets Web App Endpoint
// Can be set here or dynamically configured via localStorage
const GOOGLE_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbwth1hNMrJs12-t9cqvTcgnV9WtiJie2TGSdebFOcwHsuQFpZ5gKba3KnEcTQ-523I/exec';

function sendToGoogleSheet(total, correct, incorrect, unattempted, pct, passed) {
  const sheetUrl = localStorage.getItem('crazycoding_google_sheet_url') || GOOGLE_SHEET_WEBAPP_URL;
  if (!sheetUrl) return; // Silent if URL not configured yet

  const payload = {
    timestamp: new Date().toLocaleString('en-IN'),
    quid: state.studentQuid,
    name: state.studentName,
    section: state.studentSection,
    phone: state.studentPhone,
    subject: getSelectedUnitShortLabel(),
    total: total,
    correct: correct,
    incorrect: incorrect,
    unattempted: unattempted,
    percent: pct,
    status: passed ? 'PASSED' : 'FAILED',
    timeTaken: formatTime(state.timeTakenSec),
    tabSwitches: state.tabSwitchCount || 0
  };

  try {
    fetch(sheetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => console.log('Sheet sync note:', err));
  } catch(e) {}
}

/* ════════════════════════════════════════════════════════════
   17.  RETRY
════════════════════════════════════════════════════════════ */
function retryQuiz() {
  clearTimeout(_autoNextTimer);
  if (dom.donutFill) dom.donutFill.setAttribute('stroke-dasharray', '0 314.16');
  showScreen('details');
}

/* ════════════════════════════════════════════════════════════
   18.  KEYBOARD SHORTCUTS (quiz screen only)
════════════════════════════════════════════════════════════ */
function handleKeydown(e) {
  if (!document.getElementById('screen-quiz').classList.contains('active')) return;
  switch (e.key) {
    case 'ArrowLeft':  e.preventDefault(); goTo(state.currentIndex - 1); break;
    case 'ArrowRight': e.preventDefault(); goTo(state.currentIndex + 1); break;
    case '1': case 'a': case 'A': selectOption(0); break;
    case '2': case 'b': case 'B': selectOption(1); break;
    case '3': case 'c': case 'C': selectOption(2); break;
    case '4': case 'd': case 'D': selectOption(3); break;
    case 'm': case 'M': toggleMark(); break;
  }
}

/* ════════════════════════════════════════════════════════════
   19.  EVENT WIRING
════════════════════════════════════════════════════════════ */
function wireEvents() {
  if (dom.themeToggle) dom.themeToggle.addEventListener('click', toggleTheme);
  if (dom.btnToggleSound) dom.btnToggleSound.addEventListener('click', toggleSoundMode);
  if (dom.btnToggleAutoNext) dom.btnToggleAutoNext.addEventListener('click', toggleAutoNextMode);

  // Mobile horizontal swipe between questions (ignore scrolling inside code cards)
  if (dom.questionPanel) {
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeIgnored = false;
    dom.questionPanel.addEventListener('touchstart', e => {
      if (e.target && e.target.closest && e.target.closest('.code-snippet-box')) {
        swipeIgnored = true;
        return;
      }
      swipeIgnored = false;
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    dom.questionPanel.addEventListener('touchend', e => {
      if (swipeIgnored || !state.isQuizActive) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goTo(state.currentIndex + 1);
        else goTo(state.currentIndex - 1);
      }
    }, { passive: true });
  }

  dom.detailsForm.addEventListener('submit', handleDetailsSubmit);
  const btnStartDirect = document.getElementById('btnStartQuizDirect');
  if (btnStartDirect) {
    btnStartDirect.addEventListener('click', handleDetailsSubmit);
  }

  // Live input formatting for Indian Phone (only allow digits up to 10)
  if (dom.studentPhone) {
    dom.studentPhone.addEventListener('input', e => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
    });
  }
  if (dom.studentName) {
    dom.studentName.addEventListener('input', updateLiveSessionTerminal);
  }
  if (dom.studentSection) {
    dom.studentSection.addEventListener('change', updateLiveSessionTerminal);
  }
  if (dom.studentSemester) {
    dom.studentSemester.addEventListener('change', () => {
      syncSemQuickStrip();
      populateSubjectDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentTrack) {
    dom.studentTrack.addEventListener('change', () => {
      populateSubjectDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentSubject) {
    dom.studentSubject.addEventListener('change', () => {
      if (dom.studentSubject.value && dom.subjectError) dom.subjectError.textContent = '';
      populateUnitDropdown();
      updateLiveSessionTerminal();
    });
  }
  if (dom.studentUnit) {
    dom.studentUnit.addEventListener('change', () => {
      if (dom.studentUnit.value && dom.unitError) dom.unitError.textContent = '';
      updateUnitPreview();
      updateLiveSessionTerminal();
    });
  }

  const semStrip = document.getElementById('semQuickStrip');
  if (semStrip) {
    semStrip.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.sem-chip') : null;
      if (!btn || !dom.studentSemester) return;
      dom.studentSemester.value = btn.getAttribute('data-sem') || 'ALL';
      syncSemQuickStrip();
      populateSubjectDropdown();
      updateLiveSessionTerminal();
      playQuizSfx('nav');
    });
  }

  const vibeStrip = document.getElementById('vibeModeStrip');
  if (vibeStrip) {
    vibeStrip.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.vibe-chip') : null;
      if (!btn) return;
      applyVibeMode(btn.getAttribute('data-vibe'), true);
      playQuizSfx('select', 2);
    });
  }

  dom.btnPrev.addEventListener('click', () => goTo(state.currentIndex - 1));
  dom.btnNext.addEventListener('click', () => {
    if (state.currentIndex === state.questions.length - 1) showSubmitModal();
    else goTo(state.currentIndex + 1);
  });
  dom.btnMark.addEventListener('click', toggleMark);
  dom.btnSubmit.addEventListener('click', showSubmitModal);

  dom.btnModalCancel.addEventListener('click', hideSubmitModal);
  dom.btnModalConfirm.addEventListener('click', () => submitQuiz(false));
  dom.submitModal.addEventListener('click', e => { if (e.target === dom.submitModal) hideSubmitModal(); });

  dom.btnPrint.addEventListener('click', printResult);
  if (dom.btnDownloadCSV) {
    dom.btnDownloadCSV.addEventListener('click', downloadCSV);
  }
  dom.btnDownload.addEventListener('click', downloadResult);
  if (dom.btnDownloadJSON) {
    dom.btnDownloadJSON.addEventListener('click', downloadJSONResult);
  }
  dom.btnRetry.addEventListener('click', retryQuiz);

  // ─────────────────────────────────────────
  // Admin Login & Navigation
  // ─────────────────────────────────────────
  if (dom.btnOpenAdminLogin) dom.btnOpenAdminLogin.addEventListener('click', openAdminLogin);
  if (dom.footerAdminBtn) dom.footerAdminBtn.addEventListener('click', openAdminLogin);
  if (dom.btnAdminLoginCancel) dom.btnAdminLoginCancel.addEventListener('click', closeAdminLogin);
  if (dom.adminLoginForm) dom.adminLoginForm.addEventListener('submit', handleAdminLoginSubmit);
  if (dom.adminLoginModal) {
    dom.adminLoginModal.addEventListener('click', (e) => {
      if (e.target === dom.adminLoginModal) closeAdminLogin();
    });
  }
  if (dom.btnAdminTogglePin && dom.adminLoginPinInput) {
    dom.btnAdminTogglePin.addEventListener('click', () => {
      const isPwd = dom.adminLoginPinInput.type === 'password';
      dom.adminLoginPinInput.type = isPwd ? 'text' : 'password';
      dom.btnAdminTogglePin.textContent = isPwd ? '🙈' : '👁️';
    });
  }

  // ─────────────────────────────────────────
  // Admin Dashboard Actions
  // ─────────────────────────────────────────
  if (dom.btnAdminGoStudent) dom.btnAdminGoStudent.addEventListener('click', () => showScreen('details'));
  if (dom.btnAdminLogout) dom.btnAdminLogout.addEventListener('click', logoutAdmin);
  if (dom.btnAdminChangePin) dom.btnAdminChangePin.addEventListener('click', changeAdminPin);
  if (dom.btnAdminExportCSV) dom.btnAdminExportCSV.addEventListener('click', exportAdminCSV);
  if (dom.btnAdminExportJSON) dom.btnAdminExportJSON.addEventListener('click', exportAdminJSON);
  if (dom.btnAdminViewJSON) dom.btnAdminViewJSON.addEventListener('click', openAdminJsonViewer);
  if (dom.btnAdminPrintSheet) dom.btnAdminPrintSheet.addEventListener('click', () => window.print());
  if (dom.btnAdminAddDemo) dom.btnAdminAddDemo.addEventListener('click', addAdminDemoStudent);
  if (dom.btnAdminEmptyAddDemo) dom.btnAdminEmptyAddDemo.addEventListener('click', addAdminDemoStudent);
  if (dom.btnAdminClearAll) dom.btnAdminClearAll.addEventListener('click', clearAllAdminRecords);

  if (dom.btnAdminImportJSON && dom.adminJsonFileInput) {
    dom.btnAdminImportJSON.addEventListener('click', () => dom.adminJsonFileInput.click());
    dom.adminJsonFileInput.addEventListener('change', importAdminJSON);
  }

  if (dom.adminSearchInput) dom.adminSearchInput.addEventListener('input', renderAdminDashboard);
  if (dom.adminSectionFilter) dom.adminSectionFilter.addEventListener('change', renderAdminDashboard);
  if (dom.adminStatusFilter) dom.adminStatusFilter.addEventListener('change', renderAdminDashboard);
  if (dom.adminSortBy) dom.adminSortBy.addEventListener('change', renderAdminDashboard);

  // ─────────────────────────────────────────
  // Admin JSON Viewer Modal
  // ─────────────────────────────────────────
  if (dom.btnCloseAdminJsonModal && dom.adminJsonModal) {
    dom.btnCloseAdminJsonModal.addEventListener('click', () => dom.adminJsonModal.classList.remove('active', 'open'));
    dom.adminJsonModal.addEventListener('click', (e) => {
      if (e.target === dom.adminJsonModal) dom.adminJsonModal.classList.remove('active', 'open');
    });
  }
  if (dom.btnAdminCopyJson) {
    dom.btnAdminCopyJson.addEventListener('click', () => {
      if (dom.adminRawJsonBox) {
        navigator.clipboard.writeText(dom.adminRawJsonBox.textContent).then(() => {
          dom.btnAdminCopyJson.textContent = '✅ Copied!';
          setTimeout(() => { dom.btnAdminCopyJson.textContent = '📋 Copy JSON'; }, 2000);
        });
      }
    });
  }
  if (dom.btnAdminDownloadJsonFile) {
    dom.btnAdminDownloadJsonFile.addEventListener('click', exportAdminJSON);
  }

  // ─────────────────────────────────────────
  // Resume Quiz Banner Actions
  // ─────────────────────────────────────────
  if (dom.btnResumeQuiz) dom.btnResumeQuiz.addEventListener('click', resumeActiveQuizSession);
  if (dom.btnDiscardQuiz) dom.btnDiscardQuiz.addEventListener('click', clearActiveQuizSession);

  // ─────────────────────────────────────────
  // Anti-Cheating & Fullscreen Mode
  // ─────────────────────────────────────────
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.addEventListener('click', toggleFullscreen);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) handleTabSwitch();
  });
  window.addEventListener('blur', handleTabSwitch);

  // ─────────────────────────────────────────
  // Official Certificate Modal Actions
  // ─────────────────────────────────────────
  if (dom.btnDownloadCert) dom.btnDownloadCert.addEventListener('click', openCertificateModal);
  if (dom.btnCloseCertModal) dom.btnCloseCertModal.addEventListener('click', closeCertificateModal);
  if (dom.btnCloseCertModalBottom) dom.btnCloseCertModalBottom.addEventListener('click', closeCertificateModal);
  if (dom.btnPrintCert) dom.btnPrintCert.addEventListener('click', printCertificate);
  if (dom.certificateModal) {
    dom.certificateModal.addEventListener('click', (e) => {
      if (e.target === dom.certificateModal) closeCertificateModal();
    });
  }

  // ─────────────────────────────────────────
  // Admin Cloud Sync Modal
  // ─────────────────────────────────────────
  if (dom.btnAdminOpenSyncModal && dom.adminSyncModal) {
    dom.btnAdminOpenSyncModal.addEventListener('click', () => {
      if (dom.adminGoogleSheetUrlInput) {
        dom.adminGoogleSheetUrlInput.value = localStorage.getItem('crazycoding_google_sheet_url') || '';
      }
      dom.adminSyncModal.classList.add('active', 'open');
    });
    if (dom.btnCloseAdminSyncModal) {
      dom.btnCloseAdminSyncModal.addEventListener('click', () => dom.adminSyncModal.classList.remove('active', 'open'));
    }
    dom.adminSyncModal.addEventListener('click', (e) => {
      if (e.target === dom.adminSyncModal) dom.adminSyncModal.classList.remove('active', 'open');
    });
    if (dom.btnAdminSaveSheetUrl && dom.adminGoogleSheetUrlInput) {
      dom.btnAdminSaveSheetUrl.addEventListener('click', () => {
        const url = dom.adminGoogleSheetUrlInput.value.trim();
        localStorage.setItem('crazycoding_google_sheet_url', url);
        alert('✅ Google Sheets Web App URL successfully save ho gaya hai!');
        dom.adminSyncModal.classList.remove('active', 'open');
      });
    }
  }

  // ─────────────────────────────────────────
  // Admin GitHub Sync Modal & Actions
  // ─────────────────────────────────────────
  if (dom.btnAdminOpenGitHubModal) dom.btnAdminOpenGitHubModal.addEventListener('click', openGitHubModal);
  if (dom.btnCloseAdminGitHubModal) dom.btnCloseAdminGitHubModal.addEventListener('click', closeGitHubModal);
  if (dom.btnCloseAdminGitHubModalBottom) dom.btnCloseAdminGitHubModalBottom.addEventListener('click', closeGitHubModal);
  if (dom.adminGitHubModal) {
    dom.adminGitHubModal.addEventListener('click', (e) => {
      if (e.target === dom.adminGitHubModal) closeGitHubModal();
    });
  }
  if (dom.btnAdminTriggerGitPush) dom.btnAdminTriggerGitPush.addEventListener('click', triggerServerGitPush);
  if (dom.btnAdminSaveGitHubToken && dom.adminGitHubTokenInput) {
    dom.btnAdminSaveGitHubToken.addEventListener('click', () => {
      const token = dom.adminGitHubTokenInput.value.trim();
      localStorage.setItem(GITHUB_TOKEN_KEY, token);
      alert('✅ GitHub Personal Access Token successfully save ho gaya hai!');
    });
  }
  if (dom.btnAdminApiPushGitHub) dom.btnAdminApiPushGitHub.addEventListener('click', triggerGitHubApiPush);

  document.addEventListener('keydown', handleKeydown);
}

/* ════════════════════════════════════════════════════════════
   19B. GITHUB REPOSITORY LIVE SYNC LOGIC
════════════════════════════════════════════════════════════ */
const GITHUB_REPO = 'ankushkumar9548/CrazyCoding-Quiz';
const GITHUB_TOKEN_KEY = 'crazycoding_github_token';

function openGitHubModal() {
  if (dom.adminGitHubTokenInput) {
    dom.adminGitHubTokenInput.value = localStorage.getItem(GITHUB_TOKEN_KEY) || '';
  }
  if (dom.adminGitPushStatus) dom.adminGitPushStatus.style.display = 'none';
  if (dom.adminGitHubApiStatus) dom.adminGitHubApiStatus.style.display = 'none';
  if (dom.adminGitHubModal) dom.adminGitHubModal.classList.add('active', 'open');
}

function closeGitHubModal() {
  if (dom.adminGitHubModal) dom.adminGitHubModal.classList.remove('active', 'open');
}

// Method 1: Local server git push
async function triggerServerGitPush() {
  if (!dom.btnAdminTriggerGitPush) return;
  dom.btnAdminTriggerGitPush.disabled = true;
  dom.btnAdminTriggerGitPush.textContent = '⏳ Pushing to GitHub...';
  if (dom.adminGitPushStatus) {
    dom.adminGitPushStatus.style.display = 'block';
    dom.adminGitPushStatus.style.background = '#fef3c7';
    dom.adminGitPushStatus.style.color = '#b45309';
    dom.adminGitPushStatus.textContent = 'Git commit & push in progress...';
  }

  try {
    const res = await fetch('/api/git-push', { method: 'POST' });
    const data = await res.json();
    if (data.status === 'success') {
      dom.adminGitPushStatus.style.background = '#ecfdf5';
      dom.adminGitPushStatus.style.color = '#065f46';
      dom.adminGitPushStatus.textContent = data.message || '✅ Successfully pushed to GitHub!';
    } else {
      dom.adminGitPushStatus.style.background = '#fee2e2';
      dom.adminGitPushStatus.style.color = '#b91c1c';
      dom.adminGitPushStatus.textContent = data.message || '⚠️ Server push completed with note.';
    }
  } catch (err) {
    dom.adminGitPushStatus.style.background = '#fee2e2';
    dom.adminGitPushStatus.style.color = '#b91c1c';
    dom.adminGitPushStatus.textContent = '❌ Server not reachable. Please start server via start_server.bat or use GitHub API token method below.';
  } finally {
    dom.btnAdminTriggerGitPush.disabled = false;
    dom.btnAdminTriggerGitPush.textContent = '🚀 Push to GitHub Now';
  }
}

// Method 2: GitHub REST API direct push
async function triggerGitHubApiPush() {
  const token = (dom.adminGitHubTokenInput ? dom.adminGitHubTokenInput.value.trim() : '') || localStorage.getItem(GITHUB_TOKEN_KEY);
  if (!token) {
    alert('Please enter your GitHub Personal Access Token to sync via API.');
    return;
  }
  if (!dom.btnAdminApiPushGitHub) return;
  dom.btnAdminApiPushGitHub.disabled = true;
  dom.btnAdminApiPushGitHub.textContent = '⏳ Syncing via GitHub API...';
  if (dom.adminGitHubApiStatus) {
    dom.adminGitHubApiStatus.style.display = 'block';
    dom.adminGitHubApiStatus.style.background = '#fef3c7';
    dom.adminGitHubApiStatus.style.color = '#b45309';
    dom.adminGitHubApiStatus.textContent = 'Fetching current file SHA from GitHub...';
  }

  try {
    const submissions = getStoredSubmissions();
    const contentStr = JSON.stringify(submissions, null, 2);
    const contentBase64 = btoa(unescape(encodeURIComponent(contentStr)));

    // 1. Fetch current file SHA
    let sha = '';
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/students_database.json`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
    }

    // 2. Put file to update
    const putPayload = {
      message: `data: Sync ${submissions.length} student submissions from Quiz Portal [skip ci]`,
      content: contentBase64,
      branch: 'main'
    };
    if (sha) putPayload.sha = sha;

    const putRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/students_database.json`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(putPayload)
    });

    if (putRes.ok) {
      dom.adminGitHubApiStatus.style.background = '#ecfdf5';
      dom.adminGitHubApiStatus.style.color = '#065f46';
      dom.adminGitHubApiStatus.textContent = `✅ Successfully saved ${submissions.length} student submissions to GitHub repository!`;
    } else {
      const errData = await putRes.json().catch(() => ({}));
      dom.adminGitHubApiStatus.style.background = '#fee2e2';
      dom.adminGitHubApiStatus.style.color = '#b91c1c';
      dom.adminGitHubApiStatus.textContent = `❌ GitHub API Error: ${errData.message || 'Token unauthorized or repo error.'}`;
    }
  } catch (err) {
    dom.adminGitHubApiStatus.style.background = '#fee2e2';
    dom.adminGitHubApiStatus.style.color = '#b91c1c';
    dom.adminGitHubApiStatus.textContent = `❌ Network Error: ${err.message}`;
  } finally {
    dom.btnAdminApiPushGitHub.disabled = false;
    dom.btnAdminApiPushGitHub.textContent = '☁️ Sync to GitHub via API';
  }
}

/* ════════════════════════════════════════════════════════════
   20.  ON-PAGE PROFESSOR ADMIN DASHBOARD LOGIC
════════════════════════════════════════════════════════════ */
const ADMIN_PIN_KEY = 'crazycoding_admin_pin';
const ADMIN_AUTH_KEY = 'crazycoding_admin_auth';
const DEFAULT_ADMIN_PIN = '9568';

function getAdminPin() {
  return localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_ADMIN_PIN;
}

function isAdminAuthenticated() {
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

function openAdminLogin() {
  if (isAdminAuthenticated()) {
    showScreen('admin');
    renderAdminDashboard();
    syncSubmissionsFromServer();
    return;
  }
  if (dom.adminLoginModal) {
    dom.adminLoginModal.classList.add('active', 'open');
    if (dom.adminLoginPinInput) {
      dom.adminLoginPinInput.value = '';
      dom.adminLoginPinInput.focus();
    }
    if (dom.adminLoginErrorMsg) dom.adminLoginErrorMsg.textContent = '';
  }
}

function closeAdminLogin() {
  if (dom.adminLoginModal) dom.adminLoginModal.classList.remove('active', 'open');
}

function handleAdminLoginSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const entered = dom.adminLoginPinInput ? dom.adminLoginPinInput.value.trim() : '';
  const actual = getAdminPin();
  if (entered === actual) {
    sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
    closeAdminLogin();
    showScreen('admin');
    renderAdminDashboard();
    syncSubmissionsFromServer();
  } else {
    if (dom.adminLoginErrorMsg) dom.adminLoginErrorMsg.textContent = '❌ Incorrect PIN! Access Denied.';
    if (dom.adminLoginPinInput) {
      dom.adminLoginPinInput.value = '';
      dom.adminLoginPinInput.focus();
    }
  }
}

function logoutAdmin() {
  sessionStorage.removeItem(ADMIN_AUTH_KEY);
  showScreen('details');
}

function changeAdminPin() {
  const current = prompt('Apna current Admin PIN enter karein:');
  if (current === null) return;
  if (current !== getAdminPin()) {
    alert('❌ Current PIN galat hai!');
    return;
  }
  const newPin = prompt('Naya 4-digit PIN enter karein:');
  if (!newPin || newPin.trim().length < 4) {
    alert('❌ PIN kam se kam 4 characters ka hona chahiye!');
    return;
  }
  localStorage.setItem(ADMIN_PIN_KEY, newPin.trim());
  alert('✅ Admin PIN successfully change ho gaya hai! Naya PIN yaad rakhein.');
}

function getStoredSubmissions() {
  try {
    return JSON.parse(localStorage.getItem('crazycoding_quiz_submissions') || '[]');
  } catch(e) {
    return [];
  }
}

function saveStoredSubmissions(list) {
  localStorage.setItem('crazycoding_quiz_submissions', JSON.stringify(list));
  renderAdminDashboard();
}

async function syncSubmissionsFromServer() {
  if (window.location.protocol === 'file:') return;
  try {
    const res = await fetch('/api/submissions');
    if (!res.ok) return;
    const serverList = await res.json();
    if (!Array.isArray(serverList) || serverList.length === 0) return;

    const localList = getStoredSubmissions();
    let changed = false;
    serverList.forEach(item => {
      const exists = localList.some(s =>
        (s.id && item.id && s.id === item.id) ||
        (s.quid === item.quid && s.name === item.name && s.timestamp === item.timestamp)
      );
      if (!exists) {
        localList.push(item);
        changed = true;
      }
    });

    if (changed) {
      localList.sort((a, b) => (b.id || 0) - (a.id || 0));
      saveStoredSubmissions(localList);
    }
  } catch (e) {}
}

function renderAdminDashboard() {
  if (!dom.adminTableBody) return;
  const submissions = getStoredSubmissions();
  let filtered = [...submissions];

  // Search filter
  const q = dom.adminSearchInput ? dom.adminSearchInput.value.trim().toLowerCase() : '';
  if (q) {
    filtered = filtered.filter(item => 
      (item.name || '').toLowerCase().includes(q) ||
      (item.quid || '').toLowerCase().includes(q) ||
      (item.subject || '').toLowerCase().includes(q) ||
      (item.phone || '').toLowerCase().includes(q)
    );
  }

  // Section filter
  const sec = dom.adminSectionFilter ? dom.adminSectionFilter.value : 'ALL';
  if (sec !== 'ALL') {
    filtered = filtered.filter(item => (item.section || '').toUpperCase() === sec);
  }

  // Status filter
  const st = dom.adminStatusFilter ? dom.adminStatusFilter.value : 'ALL';
  if (st !== 'ALL') {
    filtered = filtered.filter(item => item.status === st);
  }

  // Sort
  const sortVal = dom.adminSortBy ? dom.adminSortBy.value : 'newest';
  if (sortVal === 'newest') {
    filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
  } else if (sortVal === 'scoreHigh') {
    filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
  } else if (sortVal === 'scoreLow') {
    filtered.sort((a, b) => (a.score || 0) - (b.score || 0));
  } else if (sortVal === 'nameAZ') {
    filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }

  // Update Stats
  const total = submissions.length;
  if (dom.adminStatTotal) dom.adminStatTotal.textContent = total;
  if (total === 0) {
    if (dom.adminStatPassed) dom.adminStatPassed.textContent = '0';
    if (dom.adminStatPassRate) dom.adminStatPassRate.textContent = 'Pass Rate: 0%';
    if (dom.adminStatFailed) dom.adminStatFailed.textContent = '0';
    if (dom.adminStatFailRate) dom.adminStatFailRate.textContent = 'Fail Rate: 0%';
    if (dom.adminStatAvgScore) dom.adminStatAvgScore.textContent = '0%';
    if (dom.adminStatSectionCounts) dom.adminStatSectionCounts.textContent = 'None';
  } else {
    const passedCount = submissions.filter(s => s.status === 'PASSED').length;
    const failedCount = total - passedCount;
    const passRate = Math.round((passedCount / total) * 100);
    const avgScore = Math.round(submissions.reduce((sum, s) => sum + (s.percent || s.pct || 0), 0) / total);

    const secMap = {};
    submissions.forEach(s => {
      const sec = (s.section || '').toUpperCase() || 'Other';
      secMap[sec] = (secMap[sec] || 0) + 1;
    });
    const secSummary = Object.keys(secMap).sort().map(k => `${k}: ${secMap[k]}`).join(' | ');

    if (dom.adminStatPassed) dom.adminStatPassed.textContent = passedCount;
    if (dom.adminStatPassRate) dom.adminStatPassRate.textContent = `Pass Rate: ${passRate}%`;
    if (dom.adminStatFailed) dom.adminStatFailed.textContent = failedCount;
    if (dom.adminStatFailRate) dom.adminStatFailRate.textContent = `Fail Rate: ${100 - passRate}%`;
    if (dom.adminStatAvgScore) dom.adminStatAvgScore.textContent = avgScore + '%';
    if (dom.adminStatSectionCounts) dom.adminStatSectionCounts.textContent = secSummary;
  }

  // Render Table
  dom.adminTableBody.innerHTML = '';
  if (filtered.length === 0) {
    if (dom.adminEmptyNotice) dom.adminEmptyNotice.style.display = 'block';
    if (dom.adminRecordCountNotice) dom.adminRecordCountNotice.textContent = 'Showing 0 records';
    return;
  }

  if (dom.adminEmptyNotice) dom.adminEmptyNotice.style.display = 'none';
  if (dom.adminRecordCountNotice) dom.adminRecordCountNotice.textContent = `Showing ${filtered.length} of ${submissions.length} records`;

  filtered.forEach((row, idx) => {
    const tr = document.createElement('tr');
    const isPass = row.status === 'PASSED';
    const pctColor = isPass ? 'var(--clr-success)' : 'var(--clr-danger)';

    tr.innerHTML = `
      <td style="text-align:center; font-weight:700; color:var(--clr-text-muted);">${idx + 1}</td>
      <td style="font-size:0.82rem; color:var(--clr-text-muted);">${escapeHtml(row.timestamp || '—')}</td>
      <td><span class="quid-tag">${escapeHtml(row.quid || 'N/A')}</span></td>
      <td><strong>${escapeHtml(row.name || 'Student')}</strong></td>
      <td style="text-align:center;"><span class="section-tag sec-${escapeHtml(row.section || 'I')}">Section ${escapeHtml(row.section || 'I')}</span></td>
      <td style="font-size:0.82rem; font-weight:600;">${escapeHtml(row.subject || 'CS31105 • Front-End Web Dev')}</td>
      <td>
        <a href="https://wa.me/${(row.phone || '').replace(/\D/g, '')}" target="_blank" style="color:var(--clr-success); text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:4px;">
          💬 ${escapeHtml(row.phone || '—')}
        </a>
      </td>
      <td style="font-weight:700;">${row.score !== undefined ? row.score : '—'} / ${row.total || QUIZ_QUESTION_LIMIT}</td>
      <td>
        <div class="table-pct-bar">
          <span style="font-weight:700; font-size:0.82rem;">${row.percent || row.pct || 0}%</span>
          <div class="table-pct-track">
            <div class="table-pct-fill" style="width:${row.percent || row.pct || 0}%; background:${pctColor};"></div>
          </div>
        </div>
      </td>
      <td style="text-align:center;">
        <span class="status-chip ${isPass ? 'chip-pass' : 'chip-fail'}">
          ${isPass ? '✅ PASSED' : '❌ FAILED'}
        </span>
      </td>
      <td style="font-size:0.82rem; color:var(--clr-text-muted);">${escapeHtml(row.timeTaken || '—')}</td>
      <td style="text-align:center;">
        ${(row.tabSwitches && row.tabSwitches > 0)
          ? `<span style="background:#fee2e2; color:#b91c1c; padding:2px 7px; border-radius:4px; font-weight:700; font-size:0.8rem;" title="Switched tabs ${row.tabSwitches} times">⚠️ ${row.tabSwitches}</span>`
          : `<span style="color:#10b981; font-weight:700; font-size:0.85rem;" title="Clean attempt">0</span>`
        }
      </td>
      <td style="text-align:center;">
        <button class="btn-row-del" title="Delete record" onclick="deleteAdminRecord(${Number(row.id) || 0})">🗑️</button>
      </td>
    `;
    dom.adminTableBody.appendChild(tr);
  });
}

window.deleteAdminRecord = function(id) {
  if (!confirm('Kya aap is student ka record delete karna chahte hain?')) return;
  const list = getStoredSubmissions().filter(s => s.id !== id);
  saveStoredSubmissions(list);
};

function addAdminDemoStudent() {
  const demoNames = ['Rahul Sharma', 'Priya Patel', 'Aman Verma', 'Sneha Gupta', 'Rohit Singh', 'Ananya Roy'];
  const demoSections = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  const demoSubjects = [
    'CS31105 • All Units (I–V)',
    'CS31101 • Unit I',
    'CS32104 • Unit II',
    'CS33201 • All Units (I–V)',
    'CS35302 • Unit III'
  ];
  const randName = demoNames[Math.floor(Math.random() * demoNames.length)];
  const randSec = demoSections[Math.floor(Math.random() * demoSections.length)];
  const randScore = Math.floor(Math.random() * 36) + 15;
  const randPct = Math.round((randScore / QUIZ_QUESTION_LIMIT) * 100);
  const isPassed = randPct >= 40;
  const randQuid = 'QUID-' + Math.floor(100 + Math.random() * 900);
  const randPhone = '+91987' + Math.floor(1000000 + Math.random() * 9000000);

  const newRecord = {
    id: Date.now(),
    timestamp: new Date().toLocaleString('en-IN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    }),
    quid: randQuid,
    name: randName,
    section: randSec,
    phone: randPhone,
    subject: demoSubjects[Math.floor(Math.random() * demoSubjects.length)],
    score: randScore,
    total: QUIZ_QUESTION_LIMIT,
    percent: randPct,
    status: isPassed ? 'PASSED' : 'FAILED',
    timeTaken: `${Math.floor(Math.random() * 30) + 10}m ${Math.floor(Math.random() * 60)}s`,
    tabSwitches: Math.floor(Math.random() * 3)
  };

  const list = getStoredSubmissions();
  list.unshift(newRecord);
  saveStoredSubmissions(list);
}

function clearAllAdminRecords() {
  const list = getStoredSubmissions();
  if (list.length === 0) {
    alert('Sheet already empty hai.');
    return;
  }
  if (confirm('⚠️ Warning: Kya aap sach mein poora data clear karna chahte hain?')) {
    saveStoredSubmissions([]);
  }
}

function exportAdminCSV() {
  const submissions = getStoredSubmissions();
  if (submissions.length === 0) {
    alert('Export karne ke liye koi data nahi hai!');
    return;
  }
  const headers = ['Row Number', 'Date & Time', 'Quiz ID (QUID)', 'Student Name', 'Section', 'WhatsApp Phone', 'Subject', 'Score', 'Total Questions', 'Percentage', 'Status', 'Time Taken', 'Tab Switches'];
  const rows = [headers];
  submissions.forEach((item, index) => {
    rows.push([
      index + 1,
      `"${(item.timestamp || '').replace(/"/g, '""')}"`,
      `"${(item.quid || '').replace(/"/g, '""')}"`,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      `"${(item.section || '').replace(/"/g, '""')}"`,
      `"${(item.phone || '').replace(/"/g, '""')}"`,
      `"${(item.subject || 'HTML & CSS').replace(/"/g, '""')}"`,
      item.score !== undefined ? item.score : 0,
      item.total || 100,
      `"${(item.percent || item.pct || 0)}%"`,
      `"${(item.status || '').replace(/"/g, '""')}"`,
      `"${(item.timeTaken || '').replace(/"/g, '""')}"`,
      item.tabSwitches || 0
    ]);
  });
  const csvContent = '\uFEFF' + rows.map(e => e.join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CrazyCoding_Students_Spreadsheet_${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportAdminJSON() {
  const submissions = getStoredSubmissions();
  if (submissions.length === 0) {
    alert('Export karne ke liye koi data nahi hai!');
    return;
  }
  const dataToExport = {
    exportedAt: new Date().toISOString(),
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    portal: "CrazyCoding Quiz Practice",
    totalSubmissions: submissions.length,
    submissions: submissions
  };
  const jsonStr = JSON.stringify(dataToExport, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CrazyCoding_Students_Data_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function openAdminJsonViewer() {
  const submissions = getStoredSubmissions();
  const dataToExport = {
    portal: "CrazyCoding Quiz Practice",
    evaluator: "Mr. Ankush (Assistant Professor, CSE)",
    total: submissions.length,
    submissions: submissions
  };
  if (dom.adminRawJsonBox) {
    dom.adminRawJsonBox.textContent = JSON.stringify(dataToExport, null, 2);
  }
  if (dom.adminJsonModal) dom.adminJsonModal.classList.add('active', 'open');
}

function importAdminJSON(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const parsed = JSON.parse(event.target.result);
      const newItems = Array.isArray(parsed) ? parsed : (parsed.submissions || []);
      if (!Array.isArray(newItems) || newItems.length === 0) {
        alert('❌ File mein koi valid student submissions nahi mile!');
        return;
      }
      const list = getStoredSubmissions();
      let addedCount = 0;
      newItems.forEach(item => {
        const exists = list.some(s => (s.id && s.id === item.id) || (s.quid === item.quid && s.name === item.name));
        if (!exists) {
          list.push(item);
          addedCount++;
        }
      });
      saveStoredSubmissions(list);
      alert(`✅ Success: ${addedCount} student records JSON file se successfully load ho gaye!`);
    } catch (err) {
      alert('❌ Invalid JSON file format!');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

/* ════════════════════════════════════════════════════════════
   21.  INIT
════════════════════════════════════════════════════════════ */
function syncSemQuickStrip() {
  const strip = document.getElementById('semQuickStrip');
  if (!strip || !dom.studentSemester) return;
  const val = dom.studentSemester.value || 'ALL';
  strip.querySelectorAll('.sem-chip').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sem') === val);
  });
}

function updateLiveSessionTerminal() {
  const codeEl = document.getElementById('liveSessionCode');
  if (!codeEl) return;
  const nameVal = dom.studentName && dom.studentName.value.trim() ? dom.studentName.value.trim() : 'Future Developer';
  const secVal  = dom.studentSection && dom.studentSection.value ? `Sec ${dom.studentSection.value}` : 'Any Sec';
  const semVal  = dom.studentSemester && dom.studentSemester.value !== 'ALL' ? `Semester ${dom.studentSemester.value}` : 'All Sem (1-8)';
  const subjCode = dom.studentSubject ? dom.studentSubject.value : '';
  const subjMeta = subjCode && typeof getCatalogEntry === 'function' ? getCatalogEntry(subjCode) : null;
  const subjLabel = subjMeta ? `${subjMeta.code} • ${subjMeta.title.slice(0, 26)}` : 'Select a Subject...';
  const unitVal = dom.studentUnit ? dom.studentUnit.value : '';
  let poolStr = 'Pick Unit / All';
  if (subjCode && unitVal && typeof getPoolCountForSelection === 'function') {
    const unitKeys = unitVal === 'all' ? ['unit1', 'unit2', 'unit3', 'unit4', 'unit5'] : [unitVal];
    const cnt = getPoolCountForSelection(subjCode, unitKeys);
    const draw = Math.min(typeof QUIZ_QUESTION_LIMIT !== 'undefined' ? QUIZ_QUESTION_LIMIT : 50, cnt);
    poolStr = `${unitVal === 'all' ? 'All 5 Units' : unitVal.toUpperCase()} (${draw} / ${cnt} MCQs)`;
  }
  const statusStr = subjCode && unitVal ? 'READY_TO_COOK ⚡' : 'CONFIGURING_SESSION...';

  codeEl.innerHTML =
    `<span class="tk-kw">const</span> <span class="tk-var">session</span> = {\n` +
    `  <span class="tk-key">student</span>:  <span class="tk-str">"${escapeHtml(nameVal)} (${escapeHtml(secVal)})"</span>,\n` +
    `  <span class="tk-key">semester</span>: <span class="tk-str">"${escapeHtml(semVal)}"</span>,\n` +
    `  <span class="tk-key">subject</span>:  <span class="tk-str">"${escapeHtml(subjLabel)}"</span>,\n` +
    `  <span class="tk-key">drill</span>:    <span class="tk-str">"${escapeHtml(poolStr)}"</span>,\n` +
    `  <span class="tk-key">status</span>:   <span class="tk-hi">"${escapeHtml(statusStr)}"</span>\n` +
    `};`;

  const termBox = codeEl.closest ? codeEl.closest('.hero-code-terminal') : null;
  if (termBox) {
    termBox.classList.add('term-flash');
    setTimeout(() => termBox.classList.remove('term-flash'), 380);
  }
}

function initSpotlightCards() {
  if (typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll('.spotlight-card').forEach(card => {
    if (!card || typeof card.addEventListener !== 'function') return;
    card.addEventListener('mousemove', e => {
      if (typeof card.getBoundingClientRect !== 'function' || !card.style || typeof card.style.setProperty !== 'function') return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function initHeroTicker() {
  const el = document.getElementById('heroLiveTicker');
  if (!el) return;
  const phrases = [
    'C++ • Python • DSA • Web • AI/ML',
    'Code Output & Error-Finding Drills ⚡',
    '156 CSE Subjects • Sem 1 to Sem 8',
    '50 Random MCQs • Instant Analytics 🔥',
  ];
  let idx = 0;
  setInterval(() => {
    el.classList.add('ticker-swap');
    setTimeout(() => {
      idx = (idx + 1) % phrases.length;
      el.textContent = phrases[idx];
      el.classList.remove('ticker-swap');
    }, 260);
  }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  cacheDom();
  initTheme();
  initSoundMode();
  initAutoNextMode();
  initHeroTicker();
  initSpotlightCards();
  populateSubjectDropdown();
  syncSemQuickStrip();
  updateLiveSessionTerminal();
  wireEvents();
  checkActiveQuizSession();
  showScreen('details');
});
