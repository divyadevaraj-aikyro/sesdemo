import Handlebars from "handlebars";

// Example template
const templateSource = "<h1>Welcome, {{name}}</h1><p>Your shift is at {{time}}.</p>";

// Compile
const template = Handlebars.compile(templateSource);

// Render with data
const html = template({ name: "Dr. Priya", time: "10:00 AM" });

console.log(html); // Output ready to send
