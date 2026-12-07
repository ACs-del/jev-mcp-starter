import { decideWithJev } from '../jevmodel';

async function main() {
  const result = await decideWithJev({
    model: 'jev-latest',
    state: 'Customer on Pro tier says webhook signatures started failing with 401 after rotating their secret 10 minutes ago.',
    questions: {
      department: {
        type: 'choice',
        instructions: 'Route this support ticket to the right queue.',
        criteria: {
          billing: 'Invoices, refunds, card failures, or VAT receipts',
          technical: 'API errors, webhooks, SDK setup, or auth failures',
          account: 'Sign-in, email verification, or team seats',
        },
      },
      urgency: {
        type: 'score',
        instructions: 'Score customer urgency from routine to critical.',
        criteria: ['routine', 'minor', 'high', 'critical_outage'],
      },
      escalate_human: {
        type: 'noul',
        instructions: 'Does this ticket require immediate human engineering attention?',
      },
    },
  });

  console.log(JSON.stringify(result.answers, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
