"""Seed the books table with catalog data. Idempotent — uses ON CONFLICT DO NOTHING."""

import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.database import SessionLocal
from app import models

SECTOR_BOOKS = {
    "technology": [
        {"title": "Clean Code", "author": "Robert C. Martin", "rating": "4.7", "price": "$33.99", "isbn": "9780132350884", "description": "A handbook of agile software craftsmanship"},
        {"title": "The Pragmatic Programmer", "author": "David Thomas & Andrew Hunt", "rating": "4.8", "price": "$44.99", "isbn": "9780135957059", "description": "Your journey to mastery, 20th anniversary edition"},
        {"title": "Code Complete", "author": "Steve McConnell", "rating": "4.6", "price": "$39.99", "isbn": "9780735619678", "description": "A practical handbook of software construction"},
        {"title": "Design Patterns", "author": "Gang of Four", "rating": "4.5", "price": "$41.99", "isbn": "9780201633610", "description": "Elements of reusable object-oriented software"},
        {"title": "Refactoring", "author": "Martin Fowler", "rating": "4.6", "price": "$42.99", "isbn": "9780134757599", "description": "Improving the design of existing code"},
        {"title": "The Mythical Man-Month", "author": "Frederick P. Brooks Jr.", "rating": "4.5", "price": "$28.99", "isbn": "9780201835953", "description": "Essays on software engineering"},
        {"title": "Introduction to Algorithms", "author": "Thomas H. Cormen", "rating": "4.4", "price": "$76.99", "isbn": "9780262033848", "description": "The comprehensive guide to algorithms"},
        {"title": "Structure and Interpretation", "author": "Abelson & Sussman", "rating": "4.8", "price": "$55.00", "isbn": "9780262510875", "description": "Structure and interpretation of computer programs"},
    ],
    "ai-ml": [
        {"title": "Hands-On Machine Learning", "author": "Aurelien Geron", "rating": "4.8", "price": "$52.99", "isbn": "9781098125974", "description": "With Scikit-Learn, Keras, and TensorFlow"},
        {"title": "Deep Learning", "author": "Ian Goodfellow", "rating": "4.6", "price": "$72.00", "isbn": "9780262035613", "description": "The definitive textbook on deep learning"},
        {"title": "AI: A Modern Approach", "author": "Stuart Russell & Peter Norvig", "rating": "4.5", "price": "$79.99", "isbn": "9780134610993", "description": "The leading textbook in artificial intelligence"},
        {"title": "Pattern Recognition & ML", "author": "Christopher Bishop", "rating": "4.4", "price": "$74.99", "isbn": "9780387310732", "description": "A comprehensive introduction to pattern recognition"},
        {"title": "Reinforcement Learning", "author": "Richard S. Sutton", "rating": "4.7", "price": "$64.99", "isbn": "9780262039246", "description": "An introduction to reinforcement learning"},
        {"title": "Machine Learning Yearning", "author": "Andrew Ng", "rating": "4.6", "price": "$0.00", "isbn": "B07N3GFHP2", "description": "Technical strategy for AI engineers"},
        {"title": "The Hundred-Page ML Book", "author": "Andriy Burkov", "rating": "4.5", "price": "$29.99", "isbn": "9781999579500", "description": "All you need to know about ML in 100 pages"},
        {"title": "Practical Deep Learning", "author": "Jeremy Howard & Sylvain Gugger", "rating": "4.7", "price": "$49.99", "isbn": "9781492045526", "description": "Deep learning for coders with fastai and PyTorch"},
    ],
    "data-science": [
        {"title": "Python for Data Analysis", "author": "Wes McKinney", "rating": "4.5", "price": "$44.99", "isbn": "9781098104030", "description": "Data wrangling with pandas, NumPy & Jupyter"},
        {"title": "Data Science from Scratch", "author": "Joel Grus", "rating": "4.4", "price": "$39.99", "isbn": "9781492041139", "description": "First principles with Python"},
        {"title": "Storytelling with Data", "author": "Cole Nussbaumer Knaflic", "rating": "4.7", "price": "$27.99", "isbn": "9781119002253", "description": "A data visualization guide for business"},
        {"title": "The Art of Statistics", "author": "David Spiegelhalter", "rating": "4.5", "price": "$16.99", "isbn": "9781541618510", "description": "How to learn from data"},
        {"title": "Naked Statistics", "author": "Charles Wheelan", "rating": "4.3", "price": "$15.99", "isbn": "9780393347777", "description": "Stripping the dread from the data"},
        {"title": "R for Data Science", "author": "Hadley Wickham", "rating": "4.6", "price": "$49.99", "isbn": "9781492097402", "description": "Import, tidy, transform, visualize, and model data"},
        {"title": "Practical Statistics for DS", "author": "Peter Bruce", "rating": "4.4", "price": "$44.99", "isbn": "9781492072942", "description": "50+ essential concepts using R and Python"},
        {"title": "Think Stats", "author": "Allen B. Downey", "rating": "4.2", "price": "$31.99", "isbn": "9781491907337", "description": "Exploratory data analysis in Python"},
    ],
    "web-development": [
        {"title": "Eloquent JavaScript", "author": "Marijn Haverbeke", "rating": "4.6", "price": "$31.99", "isbn": "9781593279509", "description": "A modern introduction to programming"},
        {"title": "Learning React", "author": "Alex Banks & Eve Porcello", "rating": "4.4", "price": "$39.99", "isbn": "9781492051725", "description": "Modern patterns for developing React apps"},
        {"title": "JavaScript: The Good Parts", "author": "Douglas Crockford", "rating": "4.3", "price": "$22.99", "isbn": "9780596517748", "description": "Unearthing the excellence in JavaScript"},
        {"title": "CSS in Depth", "author": "Keith J. Grant", "rating": "4.5", "price": "$39.99", "isbn": "9781617293450", "description": "Deep dive into CSS for modern web development"},
        {"title": "Node.js Design Patterns", "author": "Mario Casciaro", "rating": "4.5", "price": "$44.99", "isbn": "9781839214110", "description": "Design and implement production-grade Node.js apps"},
        {"title": "Full-Stack React & GraphQL", "author": "Anthony Accomazzo", "rating": "4.3", "price": "$39.00", "isbn": "9780998127613", "description": "Fullstack React with GraphQL"},
        {"title": "You Don't Know JS Yet", "author": "Kyle Simpson", "rating": "4.7", "price": "$29.99", "isbn": "9798602477429", "description": "Get started with JavaScript"},
        {"title": "HTML & CSS: Design & Build", "author": "Jon Duckett", "rating": "4.6", "price": "$24.99", "isbn": "9781118008188", "description": "Design and build websites"},
    ],
    "mobile-development": [
        {"title": "Flutter in Action", "author": "Eric Windmill", "rating": "4.3", "price": "$39.99", "isbn": "9781617296147", "description": "Cross-platform mobile development"},
        {"title": "iOS Programming", "author": "Christian Keur", "rating": "4.5", "price": "$49.99", "isbn": "9780135264027", "description": "The Big Nerd Ranch guide"},
        {"title": "Android Programming", "author": "Bill Phillips", "rating": "4.4", "price": "$49.99", "isbn": "9780135245125", "description": "The Big Nerd Ranch guide"},
        {"title": "React Native in Action", "author": "Nader Dabit", "rating": "4.2", "price": "$35.99", "isbn": "9781617294051", "description": "Developing iOS and Android apps with JavaScript"},
        {"title": "Kotlin in Action", "author": "Dmitry Jemerov", "rating": "4.5", "price": "$39.99", "isbn": "9781617293290", "description": "Programming for Android and beyond"},
        {"title": "SwiftUI Essentials", "author": "Neil Smyth", "rating": "4.3", "price": "$34.99", "isbn": "9781951442262", "description": "Learn iOS app development with SwiftUI"},
    ],
    "cloud-computing": [
        {"title": "Cloud Native Patterns", "author": "Cornelia Davis", "rating": "4.3", "price": "$39.99", "isbn": "9781617294297", "description": "Designing change-tolerant software"},
        {"title": "AWS in Action", "author": "Michael Wittig", "rating": "4.5", "price": "$44.99", "isbn": "9781617295119", "description": "An in-depth guide to Amazon Web Services"},
        {"title": "Kubernetes in Action", "author": "Marko Luksa", "rating": "4.7", "price": "$49.99", "isbn": "9781617293726", "description": "Deep dive into container orchestration"},
        {"title": "Cloud Architecture Patterns", "author": "Bill Wilder", "rating": "4.2", "price": "$29.99", "isbn": "9781449319779", "description": "Using Microsoft Azure"},
        {"title": "Terraform Up & Running", "author": "Yevgeniy Brikman", "rating": "4.6", "price": "$44.99", "isbn": "9781098116743", "description": "Writing infrastructure as code"},
        {"title": "Docker Deep Dive", "author": "Nigel Poulton", "rating": "4.5", "price": "$29.99", "isbn": "9781916585256", "description": "Zero to Docker in a single book"},
    ],
    "cybersecurity": [
        {"title": "The Web Application Hacker's Handbook", "author": "Dafydd Stuttard", "rating": "4.6", "price": "$38.99", "isbn": "9781118026472", "description": "Finding and exploiting security flaws"},
        {"title": "Hacking: The Art of Exploitation", "author": "Jon Erickson", "rating": "4.7", "price": "$39.99", "isbn": "9781593271442", "description": "The art of exploitation, 2nd edition"},
        {"title": "Cybersecurity Essentials", "author": "Charles J. Brooks", "rating": "4.3", "price": "$45.00", "isbn": "9781119362395", "description": "Essential guide to cybersecurity"},
        {"title": "Practical Malware Analysis", "author": "Michael Sikorski", "rating": "4.7", "price": "$49.99", "isbn": "9781593272906", "description": "The hands-on guide to dissecting malware"},
        {"title": "CompTIA Security+ Guide", "author": "Mike Meyers", "rating": "4.4", "price": "$42.00", "isbn": "9781264277803", "description": "Certification exam guide"},
        {"title": "Black Hat Python", "author": "Justin Seitz", "rating": "4.5", "price": "$29.99", "isbn": "9781718501126", "description": "Python programming for hackers and pentesters"},
    ],
    "blockchain": [
        {"title": "Mastering Bitcoin", "author": "Andreas M. Antonopoulos", "rating": "4.7", "price": "$34.99", "isbn": "9781098150099", "description": "Programming the open blockchain"},
        {"title": "Mastering Ethereum", "author": "Andreas M. Antonopoulos", "rating": "4.6", "price": "$39.99", "isbn": "9781491971949", "description": "Building smart contracts and DApps"},
        {"title": "Blockchain Basics", "author": "Daniel Drescher", "rating": "4.3", "price": "$24.99", "isbn": "9781484226032", "description": "A non-technical introduction"},
        {"title": "The Bitcoin Standard", "author": "Saifedean Ammous", "rating": "4.5", "price": "$19.99", "isbn": "9781119473862", "description": "The decentralized alternative to central banking"},
        {"title": "Token Economy", "author": "Shermin Voshmgir", "rating": "4.2", "price": "$19.99", "isbn": "9783982103815", "description": "How web3 reinvents the internet"},
        {"title": "Blockchain Revolution", "author": "Don Tapscott", "rating": "4.1", "price": "$16.99", "isbn": "9781101980149", "description": "How the technology behind Bitcoin is changing money"},
    ],
    "game-development": [
        {"title": "Game Programming Patterns", "author": "Robert Nystrom", "rating": "4.8", "price": "$34.99", "isbn": "9780990582908", "description": "Design patterns for game programming"},
        {"title": "Unity in Action", "author": "Joe Hocking", "rating": "4.4", "price": "$44.99", "isbn": "9781617299339", "description": "Multiplatform game development in C#"},
        {"title": "Game Engine Architecture", "author": "Jason Gregory", "rating": "4.7", "price": "$69.99", "isbn": "9781138035454", "description": "Comprehensive guide to game engine design"},
        {"title": "The Art of Game Design", "author": "Jesse Schell", "rating": "4.6", "price": "$44.99", "isbn": "9781138632059", "description": "A book of lenses"},
        {"title": "Mathematics for 3D Game Programming", "author": "Eric Lengyel", "rating": "4.5", "price": "$49.95", "isbn": "9781435458864", "description": "Mathematics and computer graphics"},
        {"title": "Unreal Engine 5 for Beginners", "author": "David Nixon", "rating": "4.2", "price": "$39.99", "isbn": "9781801817714", "description": "Learn game development with UE5"},
    ],
    "business-finance": [
        {"title": "The Lean Startup", "author": "Eric Ries", "rating": "4.5", "price": "$16.99", "isbn": "9780307887894", "description": "How today's entrepreneurs use continuous innovation"},
        {"title": "Zero to One", "author": "Peter Thiel", "rating": "4.5", "price": "$16.00", "isbn": "9780804139298", "description": "Notes on startups, or how to build the future"},
        {"title": "Good to Great", "author": "Jim Collins", "rating": "4.6", "price": "$18.99", "isbn": "9780066620992", "description": "Why some companies make the leap and others don't"},
        {"title": "The Intelligent Investor", "author": "Benjamin Graham", "rating": "4.7", "price": "$17.99", "isbn": "9780060555665", "description": "The definitive book on value investing"},
        {"title": "Rich Dad Poor Dad", "author": "Robert T. Kiyosaki", "rating": "4.4", "price": "$11.99", "isbn": "9781612681139", "description": "What the rich teach their kids about money"},
        {"title": "Thinking, Fast and Slow", "author": "Daniel Kahneman", "rating": "4.6", "price": "$14.99", "isbn": "9780374533557", "description": "The two systems that drive the way we think"},
        {"title": "The Psychology of Money", "author": "Morgan Housel", "rating": "4.7", "price": "$15.99", "isbn": "9780857197689", "description": "Timeless lessons on wealth, greed, and happiness"},
        {"title": "Atomic Habits", "author": "James Clear", "rating": "4.8", "price": "$16.99", "isbn": "9780735211292", "description": "Tiny changes, remarkable results"},
    ],
    "marketing": [
        {"title": "Influence", "author": "Robert B. Cialdini", "rating": "4.6", "price": "$18.99", "isbn": "9780062937650", "description": "The psychology of persuasion"},
        {"title": "Building a StoryBrand", "author": "Donald Miller", "rating": "4.7", "price": "$16.99", "isbn": "9780718033323", "description": "Clarify your message so customers will listen"},
        {"title": "Contagious", "author": "Jonah Berger", "rating": "4.4", "price": "$15.99", "isbn": "9781451686586", "description": "Why things catch on"},
        {"title": "This Is Marketing", "author": "Seth Godin", "rating": "4.3", "price": "$16.99", "isbn": "9780525540830", "description": "You can't be seen until you learn to see"},
        {"title": "Made to Stick", "author": "Chip Heath & Dan Heath", "rating": "4.5", "price": "$15.99", "isbn": "9781400064281", "description": "Why some ideas survive and others die"},
        {"title": "Hooked", "author": "Nir Eyal", "rating": "4.3", "price": "$17.99", "isbn": "9781591847786", "description": "How to build habit-forming products"},
    ],
    "design-ux": [
        {"title": "Don't Make Me Think", "author": "Steve Krug", "rating": "4.6", "price": "$35.99", "isbn": "9780321965516", "description": "A common sense approach to web usability"},
        {"title": "The Design of Everyday Things", "author": "Don Norman", "rating": "4.5", "price": "$16.99", "isbn": "9780465050659", "description": "Revised and expanded edition"},
        {"title": "Sprint", "author": "Jake Knapp", "rating": "4.4", "price": "$16.99", "isbn": "9781501121746", "description": "How to solve big problems in just five days"},
        {"title": "Lean UX", "author": "Jeff Gothelf", "rating": "4.3", "price": "$29.99", "isbn": "9781493953600", "description": "Designing great products with agile teams"},
        {"title": "Refactoring UI", "author": "Adam Wathan & Steve Schoger", "rating": "4.8", "price": "$79.00", "isbn": "9780999773307", "description": "Make your ideas look awesome"},
        {"title": "About Face", "author": "Alan Cooper", "rating": "4.4", "price": "$42.00", "isbn": "9781118766576", "description": "The essentials of interaction design"},
    ],
    "psychology": [
        {"title": "Predictably Irrational", "author": "Dan Ariely", "rating": "4.4", "price": "$15.99", "isbn": "9780061353246", "description": "The hidden forces that shape our decisions"},
        {"title": "The Power of Habit", "author": "Charles Duhigg", "rating": "4.5", "price": "$14.99", "isbn": "9780812981605", "description": "Why we do what we do in life and business"},
        {"title": "Emotional Intelligence", "author": "Daniel Goleman", "rating": "4.3", "price": "$16.00", "isbn": "9780553383713", "description": "Why it can matter more than IQ"},
        {"title": "Man's Search for Meaning", "author": "Viktor E. Frankl", "rating": "4.7", "price": "$9.99", "isbn": "9780807014295", "description": "A classic tribute to the human spirit"},
    ],
    "health-medicine": [
        {"title": "Why We Sleep", "author": "Matthew Walker", "rating": "4.7", "price": "$16.99", "isbn": "9781501144325", "description": "Unlocking the power of sleep and dreams"},
        {"title": "The Body", "author": "Bill Bryson", "rating": "4.6", "price": "$16.00", "isbn": "9780385539302", "description": "A guide for occupants"},
        {"title": "Being Mortal", "author": "Atul Gawande", "rating": "4.7", "price": "$15.00", "isbn": "9781250076229", "description": "Medicine and what matters in the end"},
        {"title": "When Breath Becomes Air", "author": "Paul Kalanithi", "rating": "4.8", "price": "$14.99", "isbn": "9780812988406", "description": "A neurosurgeon's memoir"},
        {"title": "The Emperor of All Maladies", "author": "Siddhartha Mukherjee", "rating": "4.6", "price": "$17.00", "isbn": "9781439170915", "description": "A biography of cancer"},
        {"title": "Sapiens", "author": "Yuval Noah Harari", "rating": "4.5", "price": "$15.99", "isbn": "9780062316110", "description": "A brief history of humankind"},
    ],
    "science": [
        {"title": "A Brief History of Time", "author": "Stephen Hawking", "rating": "4.6", "price": "$15.99", "isbn": "9780553380163", "description": "From the big bang to black holes"},
        {"title": "The Selfish Gene", "author": "Richard Dawkins", "rating": "4.4", "price": "$14.99", "isbn": "9780198788607", "description": "The landmark work on evolution"},
        {"title": "Cosmos", "author": "Carl Sagan", "rating": "4.7", "price": "$16.00", "isbn": "9780345539434", "description": "A personal voyage through the universe"},
        {"title": "The Gene", "author": "Siddhartha Mukherjee", "rating": "4.5", "price": "$17.00", "isbn": "9781476733524", "description": "An intimate history"},
        {"title": "Silent Spring", "author": "Rachel Carson", "rating": "4.3", "price": "$12.99", "isbn": "9780618249060", "description": "The book that launched the environmental movement"},
        {"title": "The Elegant Universe", "author": "Brian Greene", "rating": "4.4", "price": "$15.99", "isbn": "9780393338102", "description": "Superstrings, hidden dimensions, and the quest"},
    ],
    "mathematics": [
        {"title": "Godel, Escher, Bach", "author": "Douglas R. Hofstadter", "rating": "4.6", "price": "$18.99", "isbn": "9780465026562", "description": "An eternal golden braid"},
        {"title": "How to Solve It", "author": "George Polya", "rating": "4.5", "price": "$16.95", "isbn": "9780691164076", "description": "A new aspect of mathematical method"},
        {"title": "The Joy of x", "author": "Steven Strogatz", "rating": "4.4", "price": "$15.99", "isbn": "9780544105850", "description": "A guided tour of math"},
        {"title": "Fermat's Enigma", "author": "Simon Singh", "rating": "4.6", "price": "$14.99", "isbn": "9780385493628", "description": "The epic quest to solve the world's greatest problem"},
        {"title": "Infinite Powers", "author": "Steven Strogatz", "rating": "4.5", "price": "$16.99", "isbn": "9781328879981", "description": "How calculus reveals the secrets of the universe"},
        {"title": "A Mathematician's Apology", "author": "G.H. Hardy", "rating": "4.2", "price": "$12.99", "isbn": "9781107604636", "description": "A classic essay by a pure mathematician"},
    ],
    "engineering": [
        {"title": "To Engineer Is Human", "author": "Henry Petroski", "rating": "4.3", "price": "$16.99", "isbn": "9780679734161", "description": "The role of failure in successful design"},
        {"title": "Structures", "author": "J.E. Gordon", "rating": "4.5", "price": "$18.95", "isbn": "9780306812835", "description": "Or why things don't fall down"},
        {"title": "Skunk Works", "author": "Ben R. Rich", "rating": "4.7", "price": "$17.00", "isbn": "9780316743006", "description": "A personal memoir of my years at Lockheed"},
        {"title": "The Perfectionists", "author": "Simon Winchester", "rating": "4.3", "price": "$16.99", "isbn": "9780062652560", "description": "How precision engineers created the modern world"},
        {"title": "Elon Musk", "author": "Walter Isaacson", "rating": "4.4", "price": "$19.99", "isbn": "9781982181284", "description": "The biography of the visionary entrepreneur"},
    ],
    "law-policy": [
        {"title": "The Rule of Law", "author": "Tom Bingham", "rating": "4.5", "price": "$14.99", "isbn": "9780141034539", "description": "A landmark exploration of law"},
        {"title": "Just Mercy", "author": "Bryan Stevenson", "rating": "4.8", "price": "$14.99", "isbn": "9780812984965", "description": "A story of justice and redemption"},
        {"title": "The Nine", "author": "Jeffrey Toobin", "rating": "4.3", "price": "$16.99", "isbn": "9781400096794", "description": "Inside the secret world of the Supreme Court"},
        {"title": "Thinking Like a Lawyer", "author": "Frederick Schauer", "rating": "4.2", "price": "$24.00", "isbn": "9780674062481", "description": "A new introduction to legal reasoning"},
        {"title": "The Color of Law", "author": "Richard Rothstein", "rating": "4.6", "price": "$16.99", "isbn": "9781631494536", "description": "A forgotten history of how our government segregated America"},
        {"title": "Educated", "author": "Tara Westover", "rating": "4.7", "price": "$14.99", "isbn": "9780399590504", "description": "A memoir about the power of education"},
    ],
    "education": [
        {"title": "Mindset", "author": "Carol S. Dweck", "rating": "4.5", "price": "$15.99", "isbn": "9780345472328", "description": "The new psychology of success"},
        {"title": "Make It Stick", "author": "Peter C. Brown", "rating": "4.5", "price": "$15.99", "isbn": "9780674729018", "description": "The science of successful learning"},
        {"title": "Creative Schools", "author": "Ken Robinson", "rating": "4.3", "price": "$15.99", "isbn": "9780143108061", "description": "The grassroots revolution transforming education"},
        {"title": "Grit", "author": "Angela Duckworth", "rating": "4.4", "price": "$14.99", "isbn": "9781501111112", "description": "The power of passion and perseverance"},
        {"title": "Range", "author": "David Epstein", "rating": "4.5", "price": "$16.00", "isbn": "9780735214484", "description": "Why generalists triumph in a specialized world"},
    ],
    "literature": [
        {"title": "On Writing", "author": "Stephen King", "rating": "4.7", "price": "$14.99", "isbn": "9781982159375", "description": "A memoir of the craft"},
        {"title": "Bird by Bird", "author": "Anne Lamott", "rating": "4.5", "price": "$15.99", "isbn": "9780385480017", "description": "Some instructions on writing and life"},
        {"title": "The Elements of Style", "author": "William Strunk Jr.", "rating": "4.5", "price": "$9.95", "isbn": "9780205309023", "description": "The classic guide to writing well"},
        {"title": "On Writing Well", "author": "William Zinsser", "rating": "4.6", "price": "$14.99", "isbn": "9780060891541", "description": "The classic guide to writing nonfiction"},
        {"title": "Story", "author": "Robert McKee", "rating": "4.5", "price": "$18.99", "isbn": "9780060391683", "description": "Substance, structure, style, and the principles"},
        {"title": "Steal Like an Artist", "author": "Austin Kleon", "rating": "4.3", "price": "$11.99", "isbn": "9780761169253", "description": "10 things nobody told you about being creative"},
    ],
    "environment": [
        {"title": "The Uninhabitable Earth", "author": "David Wallace-Wells", "rating": "4.3", "price": "$16.00", "isbn": "9780525576709", "description": "Life after warming"},
        {"title": "Drawdown", "author": "Paul Hawken", "rating": "4.5", "price": "$22.00", "isbn": "9780143130444", "description": "The most comprehensive plan to reverse global warming"},
        {"title": "Braiding Sweetgrass", "author": "Robin Wall Kimmerer", "rating": "4.8", "price": "$15.99", "isbn": "9781571313560", "description": "Indigenous wisdom, scientific knowledge"},
        {"title": "The Sixth Extinction", "author": "Elizabeth Kolbert", "rating": "4.4", "price": "$15.99", "isbn": "9781250062185", "description": "An unnatural history"},
        {"title": "Under a White Sky", "author": "Elizabeth Kolbert", "rating": "4.2", "price": "$15.00", "isbn": "9780593136270", "description": "The nature of the future"},
    ],
    "space-astronomy": [
        {"title": "Astrophysics for People in a Hurry", "author": "Neil deGrasse Tyson", "rating": "4.4", "price": "$14.99", "isbn": "9780393609394", "description": "Essential astrophysics made accessible"},
        {"title": "The Right Stuff", "author": "Tom Wolfe", "rating": "4.5", "price": "$15.99", "isbn": "9780312427566", "description": "The story of the original astronauts"},
        {"title": "Endurance", "author": "Scott Kelly", "rating": "4.5", "price": "$16.99", "isbn": "9781524731595", "description": "A year in space, a lifetime of discovery"},
        {"title": "Pale Blue Dot", "author": "Carl Sagan", "rating": "4.6", "price": "$15.99", "isbn": "9780345376596", "description": "A vision of the human future in space"},
    ],
    "real-estate": [
        {"title": "The Book on Rental Property Investing", "author": "Brandon Turner", "rating": "4.6", "price": "$18.99", "isbn": "9780990711797", "description": "How to create wealth through real estate"},
        {"title": "The Millionaire Real Estate Investor", "author": "Gary Keller", "rating": "4.5", "price": "$18.99", "isbn": "9780071446372", "description": "Anyone can invest in real estate"},
        {"title": "Real Estate Investing Gone Bad", "author": "Phil Pustejovsky", "rating": "4.2", "price": "$14.99", "isbn": "9780615834917", "description": "21 true stories of real estate disasters"},
        {"title": "The ABCs of Real Estate Investing", "author": "Ken McElroy", "rating": "4.4", "price": "$14.95", "isbn": "9781937832032", "description": "The secrets of finding hidden profits"},
        {"title": "Long-Distance Real Estate Investing", "author": "David Greene", "rating": "4.5", "price": "$18.99", "isbn": "9780997584752", "description": "How to buy, rehab, and manage out-of-state properties"},
    ],
    "food-nutrition": [
        {"title": "How Not to Die", "author": "Michael Greger", "rating": "4.6", "price": "$16.99", "isbn": "9781250066114", "description": "Discover the foods scientifically proven to fight disease"},
        {"title": "Salt, Fat, Acid, Heat", "author": "Samin Nosrat", "rating": "4.7", "price": "$25.00", "isbn": "9781476753836", "description": "Mastering the elements of good cooking"},
        {"title": "The Food Lab", "author": "J. Kenji Lopez-Alt", "rating": "4.8", "price": "$35.00", "isbn": "9780393081084", "description": "Better home cooking through science"},
        {"title": "In Defense of Food", "author": "Michael Pollan", "rating": "4.4", "price": "$14.00", "isbn": "9780143114963", "description": "An eater's manifesto"},
        {"title": "Joy of Cooking", "author": "Irma S. Rombauer", "rating": "4.6", "price": "$30.00", "isbn": "9781501169717", "description": "The all-purpose cookbook"},
        {"title": "Eat, Drink, and Be Healthy", "author": "Walter Willett", "rating": "4.4", "price": "$17.99", "isbn": "9781501164774", "description": "The Harvard Medical School guide"},
    ],
    "fitness-sports": [
        {"title": "Starting Strength", "author": "Mark Rippetoe", "rating": "4.7", "price": "$29.95", "isbn": "9780982522738", "description": "Basic barbell training"},
        {"title": "Bigger Leaner Stronger", "author": "Michael Matthews", "rating": "4.6", "price": "$19.99", "isbn": "9781938895302", "description": "The simple science of building the ultimate body"},
        {"title": "Born to Run", "author": "Christopher McDougall", "rating": "4.5", "price": "$14.99", "isbn": "9780307279187", "description": "A hidden tribe, superathletes, and the greatest race"},
        {"title": "Can't Hurt Me", "author": "David Goggins", "rating": "4.8", "price": "$17.99", "isbn": "9781544512273", "description": "Master your mind and defy the odds"},
        {"title": "The Sports Gene", "author": "David Epstein", "rating": "4.4", "price": "$15.99", "isbn": "9781617230127", "description": "Inside the science of extraordinary athletic performance"},
        {"title": "Endure", "author": "Alex Hutchinson", "rating": "4.3", "price": "$15.99", "isbn": "9780062499981", "description": "Mind, body, and the curiously elastic limits"},
    ],
    "music-audio": [
        {"title": "How Music Works", "author": "David Byrne", "rating": "4.5", "price": "$16.99", "isbn": "9781936365531", "description": "Exploration of music by Talking Heads frontman"},
        {"title": "This Is Your Brain on Music", "author": "Daniel J. Levitin", "rating": "4.4", "price": "$15.99", "isbn": "9780452288522", "description": "The science of a human obsession"},
        {"title": "Music Theory for Dummies", "author": "Michael Pilhofer", "rating": "4.3", "price": "$19.99", "isbn": "9781119575528", "description": "Making everything easier"},
        {"title": "The Rest Is Noise", "author": "Alex Ross", "rating": "4.3", "price": "$17.00", "isbn": "9780312427719", "description": "Listening to the twentieth century"},
        {"title": "Mixing Secrets", "author": "Mike Senior", "rating": "4.6", "price": "$34.99", "isbn": "9780240815800", "description": "For the small studio"},
        {"title": "The Music Lesson", "author": "Victor L. Wooten", "rating": "4.7", "price": "$14.99", "isbn": "9780425220931", "description": "A spiritual search for growth through music"},
    ],
    "photography": [
        {"title": "Understanding Exposure", "author": "Bryan Peterson", "rating": "4.7", "price": "$22.99", "isbn": "9781607748502", "description": "How to shoot great photographs"},
        {"title": "The Photographer's Eye", "author": "Michael Freeman", "rating": "4.5", "price": "$19.99", "isbn": "9780240809342", "description": "Composition and design for better photos"},
        {"title": "Read This If You Want to Take Great Photos", "author": "Henry Carroll", "rating": "4.4", "price": "$14.95", "isbn": "9781780673356", "description": "A handbook for aspiring photographers"},
        {"title": "Humans of New York", "author": "Brandon Stanton", "rating": "4.7", "price": "$22.99", "isbn": "9781250038821", "description": "Stories from the streets of New York"},
        {"title": "Annie Leibovitz at Work", "author": "Annie Leibovitz", "rating": "4.4", "price": "$19.99", "isbn": "9780375505102", "description": "Behind the scenes with a master photographer"},
        {"title": "Within the Frame", "author": "David duChemin", "rating": "4.5", "price": "$29.99", "isbn": "9780321605023", "description": "The journey of photographic vision"},
    ],
    "travel-culture": [
        {"title": "A Walk in the Woods", "author": "Bill Bryson", "rating": "4.4", "price": "$15.99", "isbn": "9780767902526", "description": "Rediscovering America on the Appalachian Trail"},
        {"title": "Into the Wild", "author": "Jon Krakauer", "rating": "4.3", "price": "$11.99", "isbn": "9780385486804", "description": "The story of Chris McCandless"},
        {"title": "In a Sunburned Country", "author": "Bill Bryson", "rating": "4.5", "price": "$15.99", "isbn": "9780767903868", "description": "Travels in Australia"},
        {"title": "The Geography of Bliss", "author": "Eric Weiner", "rating": "4.1", "price": "$15.99", "isbn": "9780446698894", "description": "One grump's search for the happiest places"},
        {"title": "Vagabonding", "author": "Rolf Potts", "rating": "4.4", "price": "$14.99", "isbn": "9780812992182", "description": "An uncommon guide to the art of long-term travel"},
    ],
    "self-help": [
        {"title": "The 7 Habits of Highly Effective People", "author": "Stephen R. Covey", "rating": "4.5", "price": "$14.99", "isbn": "9781982137274", "description": "Powerful lessons in personal change"},
        {"title": "The Power of Now", "author": "Eckhart Tolle", "rating": "4.6", "price": "$14.99", "isbn": "9781577314806", "description": "A guide to spiritual enlightenment"},
        {"title": "Deep Work", "author": "Cal Newport", "rating": "4.6", "price": "$15.99", "isbn": "9781455586691", "description": "Rules for focused success in a distracted world"},
        {"title": "The Subtle Art of Not Giving a F*ck", "author": "Mark Manson", "rating": "4.3", "price": "$15.99", "isbn": "9780062457714", "description": "A counterintuitive approach to living a good life"},
    ],
    "product-management": [
        {"title": "Inspired", "author": "Marty Cagan", "rating": "4.6", "price": "$24.99", "isbn": "9781119387503", "description": "How to create tech products customers love"},
        {"title": "The Lean Product Playbook", "author": "Dan Olsen", "rating": "4.4", "price": "$27.99", "isbn": "9781118960875", "description": "How to innovate with minimum viable products"},
        {"title": "Cracking the PM Interview", "author": "Gayle Laakmann McDowell", "rating": "4.3", "price": "$24.99", "isbn": "9780984782819", "description": "How to land a PM job in technology"},
        {"title": "Measure What Matters", "author": "John Doerr", "rating": "4.5", "price": "$16.00", "isbn": "9780525536222", "description": "How Google, Bono, and the Gates Foundation rock OKRs"},
        {"title": "Escaping the Build Trap", "author": "Melissa Perri", "rating": "4.5", "price": "$29.99", "isbn": "9781491973790", "description": "How effective product management creates value"},
    ],
}


def parse_price(price_str: str) -> int:
    """Convert '$33.99' to 3399 cents."""
    return int(round(float(price_str.replace("$", "")) * 100))


def cover_url(isbn: str) -> str:
    return f"https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg"


def seed():
    db = SessionLocal()
    seen_isbns = set()
    count = 0

    try:
        for sector, books in SECTOR_BOOKS.items():
            for b in books:
                isbn = b["isbn"]
                if isbn in seen_isbns:
                    continue
                seen_isbns.add(isbn)

                existing = db.query(models.Book).filter(models.Book.isbn == isbn).first()
                if existing:
                    continue

                book = models.Book(
                    title=b["title"],
                    author=b["author"],
                    description=b["description"],
                    isbn=isbn,
                    price_cents=parse_price(b["price"]),
                    rating=b["rating"],
                    sector=sector,
                    cover_url=cover_url(isbn),
                )
                db.add(book)
                count += 1

        db.commit()
        print(f"Seeded {count} new books ({len(seen_isbns)} unique ISBNs total)")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
