import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('About Page Leadership Team Tests', () => {
  it('should contain the exact 3 requested leaders with local image paths', () => {
    const pagePath = path.join(__dirname, '../src/app/(public)/about/page.tsx');
    const content = fs.readFileSync(pagePath, 'utf8');

    // Confirm sample leaders are removed
    expect(content).not.toContain('Sarah Jenkins');
    expect(content).not.toContain('Mark Robertson');
    expect(content).not.toContain('Rachel Green');
    expect(content).not.toContain('Pastor Johnathan Hayes');

    // Confirm 3 leaders exist
    expect(content).toContain('Dr. Leonard');
    expect(content).toContain('Eng. Maurus');
    expect(content).toContain('Miss Asmaa');

    // Confirm image paths
    expect(content).toContain("photo: '/images/leaders/dr-leonard.jpg'");
    expect(content).toContain("photo: '/images/leaders/eng-maurus.jpg'");
    expect(content).toContain("photo: '/images/leaders/miss-asmaa.jpg'");
  });
});
