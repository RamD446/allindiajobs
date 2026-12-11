import { jobInformationRows } from './job-information';

describe('jobInformationRows', () => {
  it('keeps values on the next line with their labels, including URLs', () => {
    expect(jobInformationRows('Official Website:\nhttps://www.upsc.gov.in/\nLocation:\nHyderabad\nTime: 10:00')).toEqual([
      ['Official Website', 'https://www.upsc.gov.in/'],
      ['Location', 'Hyderabad'],
      ['Time', '10:00']
    ]);
  });

  it('does not turn a standalone URL or a following label into a value', () => {
    expect(jobInformationRows('Missing:\nSalary: 100\nhttps://example.test/')).toEqual([['Salary', '100']]);
  });
});
