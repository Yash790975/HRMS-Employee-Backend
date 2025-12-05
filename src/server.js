const app = require('./app');
const defineAssociations = require("./models/employees/associations")

const PORT = process.env.PORT || 3000;
defineAssociations();

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
