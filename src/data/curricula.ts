type L = [string, string, number, string[]]
/** Demonstration curriculum: [module title, lessons[title, summary, minutes, key points]] */
export const CURRICULA: Record<string, [string, L[]][]> = {
  'web-dev-101': [
    ['How the web works', [
      ['What happens when you open a website', 'Follow a page request from your phone to a server and back again.', 8, ['Browsers request pages from servers', 'HTML, CSS and JavaScript each do one job', 'A URL is an address, not magic']],
      ['HTML: the structure of a page', 'Write headings, paragraphs, links and lists that give a page meaning.', 12, ['Use one main heading per page', 'Links connect pages together', 'Semantic tags help screen readers']],
      ['CSS: making it look right', 'Style text, colour and spacing with a few reliable rules.', 12, ['Selectors choose what to style', 'The box model explains spacing', 'Relative units keep text readable']]]],
    ['Interactive pages', [
      ['JavaScript basics: variables and functions', 'Store values and reuse steps with small, named functions.', 12, ['Variables hold values', 'Functions package steps', 'Console messages help you debug']],
      ['Responding to clicks and forms', 'Listen for events and read what a visitor types.', 14, ['Events fire when users act', 'Read input values safely', 'Always show feedback after an action']],
      ['Working with data on a page', 'Show a list of items from an array and filter it.', 14, ['Arrays hold lists', 'Loops build repeated elements', 'Filtering shows only what matches']]]],
    ['Ship your first site', [
      ['Making pages work on phones', 'Use flexible layouts so one page fits every screen.', 12, ['Think mobile first', 'Flexbox and grid basics', 'Test at narrow widths']],
      ['Accessibility and speed basics', 'Make pages usable by everyone and light on data.', 12, ['Alt text and labels', 'Contrast and focus states', 'Small images load faster']],
      ['Publishing your project', 'Put your site online and share the link.', 10, ['Free hosting options', 'Check the live site on a phone', 'Plan your next improvement']]]]],
  'data-analysis': [
    ['Understanding data', [
      ['What data is and where it comes from', 'Learn the difference between rows, columns, records and sources.', 8, ['Every table has a story', 'Know where numbers come from', 'Questions come before charts']],
      ['Cleaning messy spreadsheets', 'Fix duplicates, blanks and inconsistent spellings.', 14, ['Remove duplicates carefully', 'Standardise names and dates', 'Keep a copy of the original']],
      ['Formulas that answer questions', 'Use sums, averages and lookups to get real answers.', 14, ['SUM, AVERAGE and COUNT', 'Lookups join two tables', 'Check results with a quick estimate']]]],
    ['Exploring with Python', [
      ['Python basics for analysts', 'Read and write the small amount of Python you actually need.', 14, ['Values, lists and loops', 'Functions save repetition', 'Read error messages calmly']],
      ['Loading and summarising a table', 'Open a CSV and describe it in a few lines of code.', 14, ['Load a file into a table', 'Summaries show the shape of data', 'Spot missing values early']],
      ['Finding patterns with groups', 'Compare categories by grouping and counting.', 14, ['Group by a column', 'Compare averages fairly', 'Beware of tiny groups']]]],
    ['Telling the story', [
      ['Choosing the right chart', 'Match the chart to the question you want to answer.', 10, ['Bars compare categories', 'Lines show change over time', 'Cut clutter and label clearly']],
      ['Building a one-page report', 'Combine a headline, a chart and a recommendation.', 14, ['Lead with the answer', 'One message per chart', 'State what you are unsure about']],
      ['Presenting findings to a decision-maker', 'Explain your result in plain language and handle questions.', 10, ['Know your audience', 'Use simple words', 'Prepare for the hard question']]]]],
  'intro-ml': [
    ['Foundations', [
      ['What machine learning really is', 'See how learning from examples differs from following rules.', 10, ['Models learn patterns from examples', 'Rules and learning solve different problems', 'Good data matters most']],
      ['Preparing data for models', 'Turn raw tables into clean inputs a model can use.', 14, ['Handle missing values', 'Encode categories as numbers', 'Scale numbers when needed']],
      ['Training and testing splits', 'Hold back data so you can test honestly.', 12, ['Never test on training data', 'A split mimics the real world', 'Use the same split to compare models']]]],
    ['First models', [
      ['Linear regression in practice', 'Predict a number from other numbers and read the result.', 16, ['A line summarises a trend', 'Coefficients show direction and size', 'Check errors, not just the fit']],
      ['Classifying with decision trees', 'Predict a category using simple yes or no questions.', 16, ['Trees ask a sequence of questions', 'Depth controls complexity', 'Trees are easy to explain']],
      ['Measuring accuracy honestly', 'Use the right measures, including when classes are uneven.', 14, ['Accuracy can mislead', 'Precision and recall explained', 'Compare against a simple baseline']]]],
    ['Responsible practice', [
      ['Overfitting and how to spot it', 'Recognise a model that memorised instead of learned.', 12, ['Great training score, poor test score', 'Simpler models often generalise better', 'More data usually helps']],
      ['Bias, fairness and privacy', 'Ask who is affected by a model and what data you should not use.', 12, ['Data reflects the past', 'Check results across groups', 'Collect only what you need']],
      ['Taking a model from notebook to use', 'Plan how a model is used, monitored and updated.', 12, ['Define who uses the result', 'Monitor for drift', 'Write down limits and assumptions']]]]],
  'cyber-basics': [
    ['Know the threats', [
      ['How attackers think', 'Understand motives and the easiest paths attackers choose.', 8, ['Most attacks target people, not machines', 'Attackers prefer easy wins', 'Small habits block big risks']],
      ['Phishing and social engineering', 'Learn the signs of a fake message and what to do next.', 12, ['Check the sender and the link', 'Urgency is a warning sign', 'Report, do not reply']],
      ['Malware in plain language', 'Know what viruses and ransomware do and how they spread.', 10, ['Only install from trusted sources', 'Keep software updated', 'Backups beat ransomware']]]],
    ['Protect yourself', [
      ['Strong passwords and password managers', 'Create passwords you can manage and attackers cannot guess.', 10, ['Long phrases beat short tricks', 'Never reuse passwords', 'A manager remembers for you']],
      ['Two-step verification', 'Add a second check to your most important accounts.', 8, ['Turn it on for email first', 'Prefer an app over text codes', 'Keep recovery options safe']],
      ['Securing phones and Wi-Fi', 'Lock down your devices and your home network.', 12, ['Screen lock and updates', 'Change the router password', 'Avoid unknown public Wi-Fi for banking']]]],
    ['Protect a small business', [
      ['Backups that actually restore', 'Plan backups and test that you can get your files back.', 12, ['Keep more than one copy', 'Store one copy away from the device', 'Test a restore']],
      ['Safe handling of customer data', 'Collect less, store it carefully and share it rarely.', 12, ['Know what data you hold', 'Limit who can see it', 'Delete what you no longer need']],
      ['Responding to an incident', 'Write a short plan for the day something goes wrong.', 12, ['Stay calm and note what happened', 'Disconnect and change passwords', 'Tell the people affected']]]]],
  'digital-marketing': [
    ['Know your customer', [
      ['Who buys from you', 'Describe your best customer in a few clear sentences.', 8, ['Start with one customer type', 'Learn their daily problems', 'Talk to real customers']],
      ['Writing a clear offer', 'Say what you sell, who it is for and why it helps.', 10, ['Lead with the benefit', 'Be specific about price and delivery', 'Make the next step obvious']],
      ['Setting a small budget', 'Decide what you can spend and what you expect back.', 10, ['Start small and test', 'Track every naira spent', 'Stop what does not work']]]],
    ['Reach people', [
      ['WhatsApp Business basics', 'Set up a catalogue, quick replies and a clear profile.', 12, ['Complete your business profile', 'Use catalogue and labels', 'Reply quickly and politely']],
      ['Social media posts that get replies', 'Plan simple posts that invite conversation.', 12, ['Show real products and people', 'Ask one clear question', 'Post on a steady schedule']],
      ['Search basics for local visibility', 'Help nearby customers find your business online.', 10, ['List your business on maps', 'Use words customers search for', 'Collect honest reviews']]]],
    ['Measure and improve', [
      ['Tracking what works', 'Keep a simple log of where customers come from.', 10, ['Ask how they found you', 'Record weekly numbers', 'Compare one change at a time']],
      ['Simple customer follow-up', 'Thank customers and invite them back.', 10, ['Follow up within a day', 'Offer a small reason to return', 'Keep a contact list safely']],
      ['Planning the next month', 'Turn what you learned into a one-page plan.', 10, ['Keep what worked', 'Pick one new experiment', 'Set a clear goal']]]]],
  'embedded-iot': [
    ['Meet the hardware', [
      ['Microcontrollers and boards', 'See what is on a board and what each part does.', 10, ['A microcontroller runs your code', 'Pins read and control things', 'Power and ground come first']],
      ['Reading a circuit diagram', 'Understand symbols, connections and a safe layout.', 12, ['Learn the common symbols', 'Resistors protect LEDs', 'Check wiring twice before power']],
      ['Your first blinking LED', 'Write and upload a program that controls a pin.', 12, ['Set a pin as output', 'Delay controls timing', 'Troubleshoot step by step']]]],
    ['Sensors and input', [
      ['Reading a sensor', 'Read a value and turn it into a useful number.', 14, ['Analog versus digital readings', 'Calibrate against a known value', 'Average to reduce noise']],
      ['Buttons, debouncing and decisions', 'Respond to inputs reliably with simple logic.', 14, ['Buttons bounce', 'Use conditions to decide', 'Keep code readable']],
      ['Displaying values on a screen', 'Show readings on a small display or serial monitor.', 12, ['Format values clearly', 'Update without flicker', 'Use the serial monitor to debug']]]],
    ['Connect it', [
      ['Sending data over Wi-Fi', 'Connect your board and send a reading to a server.', 16, ['Connect to a network safely', 'Send small, regular messages', 'Handle a lost connection']],
      ['Dashboards for your device', 'Show live data on a simple web dashboard.', 16, ['Choose what to display', 'Update live without refreshing', 'Show time and units']],
      ['Power, safety and enclosures', 'Plan batteries, safe wiring and a sturdy case.', 12, ['Estimate battery life', 'Protect against short circuits', 'Keep electronics dry and cool']]]]],
}
