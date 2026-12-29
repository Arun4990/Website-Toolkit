Website Toolkit

A lightweight Chrome extension for designers, developers, and creators. Pick colors, inspect website fonts, and download images directly from webpages.

!Website Toolkit

✨ Features
🎨 Color Picker
Pick exact pixel colors using Chrome's EyeDropper API.
Select element background and text colors.
View HEX, RGB, and HSL color values.
Copy color codes with one click.
Save color history locally.
Access previously selected colors anytime.
🔤 Font Inspector
Inspect fonts directly from webpages.
Hover over text and click to identify typography.
View font family.
Detect font size and weight.
View line height and letter spacing.
Copy CSS font properties.
Save font inspection history locally.
🖼️ Image Downloader
Detect images from HTML image elements.
Detect CSS background images.
Find images inside picture elements.
Preview detected images.
View image dimensions.
Filter images by type.
Download individual images using Chrome Downloads.
🛠️ Technologies
HTML5
CSS3
JavaScript
Chrome Extensions Manifest V3
Chrome Scripting API
Chrome Storage API
Chrome Downloads API
EyeDropper API

No external libraries, API keys, backend, or account required.

📁 Project Structure
text
website-toolkit/
│
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── content.js
├── background.js
├── README.md
│
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png


The icon files are optional during local development.

🚀 Installation
Install in Google Chrome
Download or clone this repository.
Extract the project folder if downloaded as ZIP.
Open Google Chrome.
Navigate to chrome://extensions/.
Enable Developer mode.
Click Load unpacked.
Select the website-toolkit project folder.
Pin Website Toolkit from the Chrome Extensions menu.

The extension is now available in your browser toolbar.

📖 How to Use
Color Picker
Open any regular website.
Click the Website Toolkit extension icon.
Open the Colors tab.
Select Pick Pixel Color or Select Element Color.
Pick a color.
Copy HEX, RGB, or HSL values.
Reuse colors from Color History.
Font Inspector
Open a website.
Open Website Toolkit.
Select the Fonts tab.
Click Inspect Website Font.
Hover over the text you want to inspect.
Click the text.
View its typography properties.
Copy the CSS properties or select an item from Font History.

Press ESC to cancel inspection.

Image Downloader
Open a website.
Open Website Toolkit.
Select the Images tab.
Click Scan Website Images.
Browse detected image previews.
Filter by All, IMG, or Backgrounds.
Click Save next to an image.
Chrome will handle the download.
🔐 Permissions
Permission	Purpose
activeTab	Access the currently active webpage after user interaction
scripting	Run inspection scripts on the active webpage
downloads	Download selected images
storage	Save color and font history locally
clipboardWrite	Copy color values and CSS properties

Website Toolkit does not require a user account or send browsing data to an external server.

⚠️ Limitations
Some browser internal pages cannot be inspected.
Pixel picking depends on EyeDropper API support.
The element color picker reads computed CSS colors, not exact screen pixels.
Some lazy-loaded images require scrolling before scanning.
CSS background detection supports standard CSS url() references.
Protected, authenticated, or inaccessible images may not download.
Some cross-origin image previews may fail.
SVG, canvas, blob, and data URL handling may vary by website.
🛡️ Privacy

Website Toolkit is designed to work locally in your browser.

Color history is stored using Chrome local storage.
Font history is stored using Chrome local storage.
No analytics or tracking services are included.
No external account is required.
Images are downloaded through Chrome's download functionality.
🧪 Development

To modify the extension:

Edit the source files.
Open chrome://extensions/.
Find Website Toolkit.
Click Reload.
Refresh the webpage being tested.

For debugging:

Inspect popup: Right-click the extension popup and choose Inspect.
Inspect background worker: Open the extension's service worker inspector.
Inspect webpage scripts: Use Chrome DevTools on the webpage.
🗺️ Roadmap
Color picker
HEX, RGB, HSL conversion
Color history
Font inspector
Font history
Image scanner
CSS background image detection
Individual image downloads
Improved image format detection
Export color palettes
Font preview customization
Dark mode
Improved image filtering
Chrome Web Store release


❤️ Credits

Built for designers, developers, and anyone who wants to explore website design more easily.

Website Toolkit — Your everyday website design toolkit.