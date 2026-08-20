import { describe, it, expect } from 'vitest';
import { generateSecurityCode, generateMemberNumber } from '../src/lib/utils';
import { NotificationService } from '../src/lib/notifications/service';

describe('Checkin & Member Utilities Tests', () => {
  it('should generate valid security pickup tag code for child checkin', () => {
    const code = generateSecurityCode();
    expect(code).toMatch(/^B1-[A-Z0-9]{4}$/);
  });

  it('should format member numbers with padding', () => {
    expect(generateMemberNumber(1)).toBe('MEM-00001');
    expect(generateMemberNumber(42)).toBe('MEM-00042');
    expect(generateMemberNumber(1050)).toBe('MEM-01050');
  });

  it('should trigger SMS notification driver for child checkin', async () => {
    const result = await NotificationService.sendChildCheckinSMS(
      '+254700000000',
      'Daniel Doe',
      'B1-X7K9'
    );
    expect(result.success).toBe(true);
    expect(result.messageId).toBeDefined();
  });
});
