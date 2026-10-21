import fs from 'node:fs';

const topics = ['product comparison', 'buying guide', 'usage tips', 'common questions', 'alternatives', 'maintenance'];
const prompts = topics.flatMap((topic, topicIndex) =>
  [1, 2, 3, 4].map(number => ({
    prompt_id: `DEMO-GEO-${String(topicIndex * 4 + number).padStart(2, '0')}`,
    prompt_set: 'Example Store GEO',
    site: 'Example Store',
    domain: 'example.com',
    active: true,
    engine: 'ChatGPT',
    model_or_surface: 'Browser UI',
    market: 'United States',
    language: 'en',
    topic_cluster: topic,
    intent: 'Informational',
    prompt_text: `What should I know about ${topic} for a fictional online store? Example ${number}.`,
    target_page: `https://example.com/blog/${topic.replaceAll(' ', '-')}/`,
  }))
);

fs.mkdirSync('examples', { recursive: true });
fs.writeFileSync('examples/geo-prompts.json', JSON.stringify(prompts, null, 2) + '\n');
