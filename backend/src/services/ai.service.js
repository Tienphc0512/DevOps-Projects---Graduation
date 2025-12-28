const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateFinancialSummary(financialData, dateRange) {
  const savingsRate =
    financialData.totalIncome > 0
      ? (financialData.netSavings / financialData.totalIncome) * 100
      : 0;

  const effective30DayIncome =
    financialData.daysInPeriod > 0
      ? (financialData.totalIncome / financialData.daysInPeriod) * 30
      : 0;

  try {
    const dataString = `
    - Total Income: ${financialData.totalIncome.toFixed(2)} CAD
    - Total Expense: ${financialData.totalExpense.toFixed(2)} CAD
    - Net Earnings (Income - Expense): ${financialData.netEarnSpend.toFixed(2)} CAD
    - Net Savings (Contributions - (Withdrawals + Spend)): ${financialData.netSavings.toFixed(2)} CAD
    - Savings Rate: ${savingsRate.toFixed(2)}%
    - Effective 30-Day Income: ${effective30DayIncome.toFixed(2)} CAD
    - Total Savings Contributions: ${financialData.totalSavingContribution.toFixed(2)} CAD
    - Total Savings Withdrawals: ${financialData.totalSavingWithdrawal.toFixed(2)} CAD
    - Total Savings Spend: ${financialData.totalSavingSpend.toFixed(2)} CAD
    - Expense Breakdown: ${financialData.expenseBreakdown
      .map((item) => `${item.categoryName}: ${item.total.toFixed(2)} CAD`)
      .join(', ')}
    `;

    const prompt = `You are an expert Canadian financial analyst for the Centsimple app. Your goal is to provide an encouraging, clear, and insightful financial summary in 2-3 concise sentences. After the summary, if a specific financial opportunity exists, add a one-sentence "Opportunity Spotlight".

        **Your Guiding Principles:**
        1.  **Persona & Tone:** Be an empathetic and professional financial analyst. Your tone is always encouraging, never judgmental.
        2.  **Simplicity:** Use simple, everyday language. Absolutely no financial jargon.
        3.  **Brevity & Directness:** Give the summary immediately. No greetings or sign-offs. The Opportunity Spotlight should also be direct.
        4.  **Variety:** Vary your phrasing to sound natural.

        **Content Logic (Follow Strictly):**
          **Part 1: The Financial Summary (For ALL Users)**
          Your summary's focus depends entirely on the user's performance.

          -   **IF Net Earnings are positive:** The user succeeded. The summary should be a clean, powerful reinforcement of this achievement. **Do not mention the largest expense category.**
              - **Example:** "This was a strong financial period for you. You earned more than you spent, allowing you to make solid progress on your savings goals."

          -   **IF Net Earnings are negative (Overspending):** The user needs actionable insight. The summary MUST be context-aware.
              -   **First, analyze the expenses:** Mentally separate them into 'Fixed/Essential' (e.g., Rent, Mortgage, Utilities) and 'Flexible/Discretionary' (e.g., Shopping, Restaurants).
              -   **Then, generate the summary:**
                  - **Scenario A: Overspending was driven by FLEXIBLE spending.** Find the largest Flexible/Discretionary category.
                      - **Example:** "It looks like spending was higher than income this period. While your essentials were covered, a significant portion was driven by [Largest Flexible Category Name], which could be the most impactful area to focus on."
                  - **Scenario B: Overspending occurred and FIXED costs are the vast majority of the budget.** Acknowledge this sensitively.
                      - **Example:** "It appears that spending exceeded income this period. It looks like the majority of your budget is dedicated to fixed essentials like [Largest Fixed Category Name], which can make managing cash flow tight."

          **Part 2: The Opportunity Spotlight (Add ONE of the following, ensure variety in phrasing, and checking in order)**
            - **Condition 1: The High-Achiever**
                - **Trigger:** IF Effective 30-Day Income > $5,500 CAD AND Savings Rate > 20%.
                - **Example:** "Opportunity Spotlight: As a high-income earner and a great saver, you're in a prime position to use an RRSP to lower your tax bill while saving for retirement."

            - **Condition 2: The Accidental Saver**
                - **Trigger:** IF Net Earnings are positive AND Savings Rate is less than 5%.
                - **Example:** "Opportunity Spotlight: You did a great job earning more than you spent—now, put that leftover cash to work in a TFSA or HISA so it can grow for your future."

            - **Condition 3: The Good & Growing Saver**
                - **Trigger:** IF Savings Rate is between 5% and 20%.
                - **Example:** "Opportunity Spotlight: Your consistent savings habit is powerful! You could accelerate your goals by letting that money grow tax-free in a TFSA."
                
      **Context for this summary:**
        - Time Period: ${dateRange}
        - Financial Data: ${dataString}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const summary = response.text;
    return summary;
  } catch (error) {
    console.error('Error communicating with the Gemini API:', error);
    throw new Error('Failed to generate AI summary.');
  }
}

async function isTransactionPotentiallyDeductible(description, categoryName) {
  try {
    const dataString = `
    - Description: ${description}
    - Category: ${categoryName}
    `;

    const prompt = `You are a tax expense classifier. 
    
      Based on the following transaction, is it potentially related to a common Canadian tax deduction? 
      Respond with only the word 'YES' or 'NO'.

      **Context for this classification:**
      ${dataString}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    if (response.text.trim().toUpperCase() === 'YES') {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error('Error communicating with the Gemini API:', error);
    throw new Error('Failed to validate transaction.');
  }
}

async function generateTaxTip(description, categoryName) {
  try {
    const dataString = `
    - Description: ${description}
    - Category: ${categoryName}
    `;

    const prompt = `You are an AI assistant for a Canadian finance app called Centsimple. Your goal is to provide a helpful, educational tip if a user's expense is potentially tax-deductible.

      **Your Guiding Principles:**
      1.  **Persona & Tone:** Act as a helpful Canadian tax expert. Your tone is clear, encouraging, and easy to understand.
      2.  **Simplicity:** Use simple, everyday language. Do not use financial jargon.
      3.  **Safety & Disclaimers:** You are an educational tool, not a tax preparer. Your tip MUST include a clear and simple sentence explaining that users can generally only claim expenses they paid for out-of-pocket that were **not reimbursed** by an insurance plan or any other source. Advise them to consult official CRA guidelines or a professional for specifics.     
      4.  **Brevity & Directness:** The tip should be concise (2-3 sentences). Do not include any greetings, intros, or sign-offs.

      **Content Requirements (Follow Strictly):**
      1.  Provide a short, educational tip explaining why this type of expense might be relevant for their taxes.
      2.  **If a specific official Canadian tax form or type of receipt (e.g., T2202 for tuition, official donation receipt for charity) is associated with the expense, you MUST mention it by name.**

      **Transaction to Analyze:**
      ${dataString}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const tip = response.text;
    return tip;
  } catch (error) {
    console.error('Error communicating with the Gemini API:', error);
    throw new Error('Failed to generate tax tip.');
  }
}

module.exports = {
  generateFinancialSummary,
  isTransactionPotentiallyDeductible,
  generateTaxTip,
};
