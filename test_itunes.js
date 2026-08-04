const https = require('https');

const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages|extracts&generator=search&gsrsearch=incategory:%222024_films%22&gsrlimit=5&format=json&pithumbsize=600';

https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => { data += chunk; });
  res.on('end', () => {
    const pages = JSON.parse(data).query.pages;
    console.log(Object.values(pages).map(p => ({ title: p.title, image: p.thumbnail?.source })));
  });
});

