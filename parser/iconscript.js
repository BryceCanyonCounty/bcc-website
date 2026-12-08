const fs = require("fs");
const path = require("path")

var files = fs.readdirSync(path.join(path.dirname(__filename), "../public/servericons/"));
let icons = [];
files.forEach((file) => {
  icons.push(file);
});

fs.writeFile(path.join(path.dirname(__filename), "../app/data/icons.json"), JSON.stringify(icons), (err) => {
  if (err) console.log(err);
  else {
    console.log("File written successfully\n");
  }
});
