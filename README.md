Since Node.js projects do not include heavy dependency folders (node_modules) on GitHub, you need to download the source code and install the dependencies locally.

Step 1: Clone the Repository
First, get the project files onto your local machine by using Git CLI. Open your terminal or command prompt and run the following command:

git clone https://github.com/Riyadhfrr/sticker-maker.git

Step 2: Install Dependencies
Before running the application, you must install the required libraries (such as React and background removal tools) listed in the package.json file.
Open your terminal/CLI and navigate into the project directory:

cd sticker-maker

Run the installation command:

npm install

(This will automatically recreate the node_modules folder and fetch all required packages).

Step 3: Start the Local Development Server
Now that the project setup is complete, you can launch the application by typing in your terminal:

npm run dev

The terminal will display a local address (typically http://localhost:5173).
Ctrl+Click the link or copy-paste it into your preferred web browser to open and use the tool!
