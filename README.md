<h1>Getting started </h1>
First follow these instructions <a href='https://reactnative.dev/docs/environment-setup'>setting up the development environment</a>
<p>Clone the project</p>
<p>run the npm install command to install all dependencies</p>

<h4>Set up slayer package used for data filtering algorithms </h4>
<p>run the npm install command to install all dependencies</p>
<p>Copy shim.js and paste it in node_modules/slayer/ directory</p>
<p>import the shim.js in slayer index.js file using require('./shim')</p>

<h5>Slayer package</h5>
<ol>
  <li>Navigate to the node_modules/slayer/lib/readers/array.js</li>
  <li>change fromArray function to return just the array rather than a promise </li>
</ol>

<h3>Changelog</h3>

<h3>Version 0.1.0-alpha03</h3>
<ul>
<li>Bug: Android - device does not automatically disconnect after session expiration</li>
<li>Bug: iOS - provider login anomalies</li>
<li>Bug: add notification permission on provider dashboard screen</li>
<li>Bug: Fix device selection function</li>
<li>BUG: iPhone - provider logged out randomly when viewing data.<br/>Background: This happened on the shared account which logs out everybody logged to that account if one person logs out.<br/>Disclaimer: this is not ios only, it can also happen on android</li>
<li>Bug: iOS- removed ios flash at launch screen</li>
<li>Tool: added reactotron to keep a track of the status of the application, monitor the console.log messages, check API request and responses, dispatch actions(state)  and app automation in real-time
<li>Bug android: fixed background data upload</li>
<li>Added a screen that notifies patients that data collection process has ended due to lost of internet connection</li>
  <li>Now data collection and upload stops in the app if the device goes off or suddenly disconnects</li> 
</ul>
  
<h3>Version 0.1.0-alpha04</h3>
<ul>
<li>Bug: Locally Save Device BLE device to remove data duplication on android after app is killed</li>
<li>Feat: Sort uploaded data from the newest to the oldest batch</li>
<li>Display 5s of recorded data instead of 1seconds</li>
<li>Changed the toast message library for better control from nativebase</li>
<li>Bug: on previous versions, if the app was previously collecting data and the device is suddenly turned off it would cause the ecg screen to be vertical and have a distorted UI</li>
<li>Notify users to turn their bluetooth on for app and device connection</li>
<li>Display a screen to notify users that the data collection has been suspended due to either lost of connection to the device or lost of internet connection</li>
</ul>


<h3>Version 0.1.0-alpha05</h3>
<ul>
<li>Feat: Update the area of service UI to make it more intuitive.</li>
<li>Feat: Add the area of service saved at registration as the primary location for the physician</li>
<li>Feat: Added the start, end time of the recorded data as well as the recording length</li>
<li>Added a pull to refresh feature on the recorded screens ( Patient and Provider) to get the newly updated data as patients are uploading their data</li>
<li>Save and list all countries of services for a provider for easy access and modification. That also includes, adding and removing a postal code from the list of Area of Services. In the event of removing all postal codes in a country, check if the country also gets deleted. The only exception is the primary postal code which cannot be deleted</li>
<li>Updated the fontsize of the data upload failure screen to make it easy to see the continue button</li>
<li>Display a screen to notify users that the data collection has been suspended due to either lost of connection to the device or lost of internet connection</li>
<li>Filter out signals >= 4000 to remove the sudden spikes from the new necklaces</li>
</ul>


