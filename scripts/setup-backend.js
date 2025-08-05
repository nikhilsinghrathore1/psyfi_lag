// Backend setup and initialization script
import fs from "fs"

console.log("Setting up Alx Backend Infrastructure...")

// Create directory structure
const directories = [
  "backend/src/controllers",
  "backend/src/middleware",
  "backend/src/models",
  "backend/src/routes",
  "backend/src/services",
  "backend/src/utils",
  "backend/src/config",
  "backend/src/types",
  "backend/database/migrations",
  "backend/database/seeds",
  "backend/logs",
  "backend/uploads",
]

directories.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`Created directory: ${dir}`)
  }
})

console.log("Backend directory structure created successfully!")
console.log("Next steps:")
console.log("1. Install dependencies: npm install")
console.log("2. Set up environment variables")
console.log("3. Run database migrations")
console.log("4. Start the development server")
