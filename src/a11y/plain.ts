/** Plain-language versions of every built-in lesson, keyed by lesson id. Instructors' own lessons fall back to a short summary. */
const RAW: Record<string, string[]> = {
 "web-dev-101": [
  "A website is a set of files. Your phone asks a server for them, and the server sends them back.",
  "HTML is the skeleton of a page. It tells the browser what is a heading, a paragraph, a link or a list.",
  "CSS is the style. It sets colours, text size and space so the page looks neat.",
  "JavaScript makes a page do things. A variable stores a value. A function is a small named job you can reuse.",
  "A click or a typed word is an event. Your code can listen for it and then show a reply.",
  "A list of items can be shown on the page. A loop builds each item, and a filter keeps only the ones you want.",
  "Design for the small phone screen first. Then the page grows to fit bigger screens.",
  "Make the page easy for everyone. Add text for pictures, use clear colours and keep images small.",
  "Put your site on a free host, open the link on a phone, and note one thing to improve."
 ],
 "data-analysis": [
  "Data is facts in a table. Rows are records and columns are details. Start with the question you want to answer.",
  "Messy data has repeats, blanks and different spellings. Clean it, but keep a copy of the original.",
  "Use formulas like sum and average to get answers. Check each answer with a quick guess.",
  "Python is a way to give a computer clear steps. You only need lists, loops and functions to start.",
  "Open a file as a table, then look at the top rows and the totals. Find missing values early.",
  "Group rows by a column, such as city. Then compare the averages, but be careful with very small groups.",
  "Pick the chart that fits the question. Bars compare groups and lines show change over time.",
  "A good report has a headline, one chart and one clear piece of advice. Say what you are not sure about.",
  "Explain your result in simple words. Know who is listening and be ready for their hardest question."
 ],
 "intro-ml": [
  "Machine learning finds patterns in examples. It does not follow fixed rules. Good data matters most.",
  "Models need clean numbers. Fill or remove missing values and turn categories into numbers.",
  "Keep some data hidden for testing. Never test a model on the data it learned from.",
  "A straight line can show a trend and predict a number. Check the size of the errors, not only the picture.",
  "A decision tree asks yes or no questions to pick a group. It is easy to explain.",
  "Accuracy can mislead. Compare your model with a very simple guess to see if it truly helps.",
  "Overfitting means the model memorised instead of learned. It scores well on old data and badly on new data.",
  "Data can carry old unfairness. Check results for different groups and collect only what you need.",
  "Decide who will use the model, watch it over time, and write down what it cannot do."
 ],
 "cyber-basics": [
  "Most attacks aim at people, not machines. Attackers take the easiest way in, so small good habits matter.",
  "A fake message tries to rush you. Check who sent it and where the link goes. Report it, do not reply.",
  "Malware is harmful software. Install apps only from trusted places, update often and keep backups.",
  "Use long passwords and never reuse them. A password manager can remember them for you.",
  "Two-step sign-in adds a second check. Turn it on for your email first.",
  "Lock your phone, keep it updated and change your router password. Avoid public Wi-Fi for banking.",
  "Keep more than one copy of your files, and keep one away from the device. Test that you can restore it.",
  "Collect less customer data, keep it safe and share it rarely. Delete what you no longer need.",
  "If something goes wrong, stay calm and write down what happened. Disconnect, change passwords and tell the people affected."
 ],
 "digital-marketing": [
  "Describe one kind of customer clearly. Learn their daily problems by talking to real people.",
  "Say what you sell, who it is for and why it helps. Make the next step easy.",
  "Decide how much you can spend. Start small, track every naira and stop what does not work.",
  "Fill in your WhatsApp Business profile. Use the catalogue and quick replies, and answer fast.",
  "Post real photos and ask one clear question. Post on a steady schedule.",
  "Put your business on maps and use words your customers search for. Ask happy customers for honest reviews.",
  "Ask each new customer how they found you. Write the numbers weekly and change one thing at a time.",
  "Thank customers within a day and give a small reason to return. Keep their contacts safe.",
  "Keep what worked, try one new idea and set one clear goal for next month."
 ],
 "embedded-iot": [
  "A microcontroller is a tiny computer on a board. Pins read and control things. Power and ground come first.",
  "A circuit diagram shows how parts connect. Learn the symbols and check the wiring twice before you add power.",
  "Blinking an LED is the first project. Set a pin as output, wait a little, then switch it.",
  "A sensor gives a number. Compare it with a known value and average a few readings to reduce noise.",
  "Buttons can bounce and send many signals. Use simple conditions and keep the code easy to read.",
  "Show readings on a small screen or the serial monitor. Format the numbers clearly and show units.",
  "Connect the board to Wi-Fi and send small messages often. Plan what to do when the connection drops.",
  "A dashboard shows your device data live. Pick what to show and add time and units.",
  "Estimate battery life, protect wires from short circuits and keep the electronics dry and cool."
 ]
}
export const PLAIN: Record<string, string> = {}
for (const [cid, list] of Object.entries(RAW)) list.forEach((t, i) => { PLAIN[`${cid}-m${Math.floor(i / 3) + 1}-l${(i % 3) + 1}`] = t })
export const plainFor = (lessonId: string) => PLAIN[lessonId]
