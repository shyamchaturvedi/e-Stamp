import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";

// Debounce function to limit API calls
function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<F>): Promise<ReturnType<F>> =>
    new Promise(resolve => {
      if (timeout) {
        clearTimeout(timeout);
      }

      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
}


const StampForm = ({ data, setData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const fields = [
    { name: 'certificateNo', label: 'Certificate No.' },
    { name: 'issuedDate', label: 'Certificate Issued Date' },
    { name: 'accountRef', label: 'Account Reference' },
    { name: 'uniqueDocRef', label: 'Unique Doc. Reference' },
    { name: 'purchasedBy', label: 'Purchased by' },
    { name: 'docDescription', label: 'Description of Document' },
    { name: 'propertyDescription', label: 'Property Description', type: 'textarea' },
    { name: 'considerationPrice', label: 'Consideration Price (Rs.)' },
    { name: 'firstParty', label: 'First Party' },
    { name: 'secondParty', label: 'Second Party' },
    { name: 'stampDutyPaidBy', label: 'Stamp Duty Paid By' },
    { name: 'stampDutyAmount', label: 'Stamp Duty Amount (Rs.)', type: 'number' },
    { name: 'qrCodeData', label: 'QR Code Data (URL/Text)', type: 'textarea' },
  ];

  return (
    <div className="w-full md:w-1/3 bg-gray-100 p-6 print:hidden overflow-y-auto h-screen">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">e-Stamp Details</h2>
      <form className="space-y-4">
        {fields.map(field => (
          <div key={field.name}>
            <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
            {field.type === 'textarea' ? (
              <textarea
                id={field.name}
                name={field.name}
                value={data[field.name]}
                onChange={handleChange}
                rows={3}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <input
                type={field.type || 'text'}
                id={field.name}
                name={field.name}
                value={data[field.name]}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            )}
          </div>
        ))}
      </form>
    </div>
  );
};

const Certificate = ({ data, amountInWords }) => {
  const detailsData = [
    { label: 'Certificate No.', value: data.certificateNo, mono: true },
    { label: 'Certificate Issued Date', value: data.issuedDate },
    { label: 'Account Reference', value: data.accountRef },
    { label: 'Unique Doc. Reference', value: data.uniqueDocRef, mono: true },
    { label: 'Purchased by', value: data.purchasedBy },
    { label: 'Description of Document', value: data.docDescription, isBold: true },
    { label: 'Property Description', value: data.propertyDescription },
    { label: 'Consideration Price (Rs.)', value: data.considerationPrice === '' || data.considerationPrice === '0' ? '—' : data.considerationPrice },
    { label: 'First Party', value: data.firstParty },
    { label: 'Second Party', value: data.secondParty },
    { label: 'Stamp Duty Paid By', value: data.stampDutyPaidBy },
  ];

  const nameText = `${data.purchasedBy} ₹${data.stampDutyAmount} `.repeat(6);
  const dateText = `${data.issuedDate} `.repeat(5);

  return (
    <div className="bg-gray-200 min-h-screen flex items-center justify-center p-4 font-[Arial,sans-serif] text-black print:bg-white print:p-0 print:block print:min-h-0">
      <div className="w-full max-w-[800px] bg-white shadow-2xl border-[5px] border-double border-gray-400 print:shadow-none print:border-[2px] print:max-w-none">
        <div className="certificate-inner relative p-10">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
            alt="Watermark"
            className="absolute inset-0 m-auto w-[450px] h-[450px] opacity-[0.04] z-0"
          />
          <div className="relative z-10 flex flex-col justify-between min-h-[950px]">
            <div>
              <div className="absolute top-8 left-[-48px] [writing-mode:vertical-rl] transform rotate-180 text-[10px] tracking-normal text-gray-400 font-semibold uppercase select-none whitespace-nowrap">
                {dateText}
              </div>
              <div className="absolute top-8 right-[-48px] [writing-mode:vertical-rl] transform rotate-180 text-[10px] tracking-normal text-gray-400 font-semibold uppercase select-none whitespace-nowrap">
                {nameText}
              </div>

              <div className="header relative text-center pb-2 mb-2">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
                  alt="Government of India Emblem"
                  className="absolute top-0 left-0 h-16"
                />
                <div className="flex justify-between items-center">
                  <div className="w-16"></div>
                  <div className="text-center">
                    <h3 className="font-bold text-xl tracking-wider">INDIA NON JUDICIAL</h3>
                    <h4 className="font-bold text-lg">Government of Uttar Pradesh</h4>
                    <div className="font-bold text-sm mt-1">e-Stamp</div>
                  </div>
                  <img
                    src={`https://barcode.tec-it.com/barcode.ashx?data=${data.certificateNo}&code=Code128&translate-esc=false&eclevel=L`}
                    alt="Barcode"
                    className="h-10"
                  />
                </div>
                <hr className="mt-2 border-gray-400" />
              </div>

              <div className="absolute top-24 right-10 text-3xl font-bold text-gray-800">₹{data.stampDutyAmount}</div>

              <table className="w-full mt-4 text-sm border-collapse">
                <tbody>
                  {detailsData.map((item, index) => (
                    <tr key={index}>
                      <td className="font-bold w-48 align-top pr-2 py-0.5">{item.label}</td>
                      <td className="align-top pr-2 py-0.5">:</td>
                      <td className={`${item.mono ? 'font-mono' : ''} ${item.isBold ? 'font-bold' : ''} leading-snug py-0.5`}>
                        {item.value}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="font-bold w-48 align-top pr-2 py-0.5">Stamp Duty Amount(Rs.)</td>
                    <td className="align-top pr-2 py-0.5">:</td>
                    <td className="py-0.5">
                      <span className="font-bold">{data.stampDutyAmount}</span> {amountInWords}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="qr-section flex mt-6 items-center">
                <div
                  className="qr-code w-28 h-28 bg-cover bg-center border-2 border-black flex-shrink-0"
                  style={{ backgroundImage: `url('https://api.qrserver.com/v1/create-qr-code/?size=112x112&data=${encodeURIComponent(data.qrCodeData)}')` }}
                  title="QR Code"
                ></div>
                <div className="ml-4 max-w-md font-bold text-xs leading-tight">
                  I, {data.purchasedBy.toUpperCase()}<br />
                  DECLARE THAT THIS E-STAMP CERTIFICATE IS BEING USED IN<br />
                  ORIGINAL FORM AND IS NOT A PHOTOCOPY
                  <span className="block font-normal font-mono text-[11px] mt-2 text-gray-800">{data.certificateNo}</span>
                </div>
              </div>

              <div className="footer-line mt-24 text-xs text-gray-800 flex items-center">
                <span className="flex-grow border-b border-dashed border-gray-500"></span>
                <span className="mx-4 font-semibold">Please write or type below this line</span>
                <span className="flex-grow border-b border-dashed border-gray-500"></span>
              </div>
            </div>
            <div className="statutory-alert text-[9px] leading-tight text-gray-900">
              <strong className="font-bold">Statutory Alert:</strong><br />
              1. The authenticity of this Stamp certificate should be verified at 'www.shcilestamp.com' or using e-Stamp Mobile App of Stock Holding.<br />
              Any discrepancy in the details on this Certificate and as available on the website / Mobile App renders it invalid.<br />
              2. The onus of checking the legitimacy is on the users of the certificate.<br />
              3. In case of any discrepancy please inform the Competent Authority.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [data, setData] = useState({
    certificateNo: 'IN-UP31511513054232X',
    issuedDate: '08-Nov-2025 05:17 PM',
    accountRef: 'SELFPRINT (PU)/ up-self/ LUCKNOW/ UP-LKN',
    uniqueDocRef: 'SUBIN-UPUP-SELF59963260000099X',
    purchasedBy: 'SHYAM CHATURVEDI',
    docDescription: 'Article 4 Affidavit',
    propertyDescription: 'AFFIDAVIT DECLARING INVESTMENT MADE BY SHYAM CHATURVEDI IN SHREYA GROUP OF COMPANY FOR AGREEMENT PUR',
    considerationPrice: '0',
    firstParty: 'SHYAM CHATURVEDI',
    secondParty: 'SHREYA GROUP OF COMPANY',
    stampDutyPaidBy: 'SHYAM CHATURVEDI',
    stampDutyAmount: '10',
    qrCodeData: 'https://www.shcilestamp.com/verify?certNo=IN-UP31511513054232X',
  });

  const [amountInWords, setAmountInWords] = useState('(Ten only)');
  const [isConverting, setIsConverting] = useState(false);
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const convertAmountToWords = useCallback(async (amount) => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setAmountInWords('');
      return;
    }
    setIsConverting(true);
    try {
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Convert the number ${amount} into Indian English words suitable for a legal document. The format should be the capitalized word followed by "only" inside parentheses. For example, for 10, the output should be "(Ten only)". For 500, it should be "(Five Hundred only)".`,
      });
      setAmountInWords(response.text.trim());
    } catch (error) {
      console.error("Error converting amount to words:", error);
      setAmountInWords('(Conversion failed)');
    } finally {
      setIsConverting(false);
    }
  }, []);

  const debouncedConvert = useCallback(debounce(convertAmountToWords, 500), [convertAmountToWords]);

  useEffect(() => {
    debouncedConvert(data.stampDutyAmount);
  }, [data.stampDutyAmount, debouncedConvert]);


  return (
    <div className="flex flex-col md:flex-row bg-gray-200">
      <StampForm data={data} setData={setData} />
      <div className="w-full md:w-2/3 relative">
        <button
          onClick={() => window.print()}
          className="fixed top-4 right-4 bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors print:hidden flex items-center gap-2 z-50"
          aria-label="Print Certificate"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7V9h6v3z" clipRule="evenodd" />
            <path d="M9 16a1 1 0 011-1h0a1 1 0 011 1v1a1 1 0 01-1 1h0a1 1 0 01-1-1v-1z" />
          </svg>
          <span>Print Certificate</span>
        </button>
        <Certificate data={data} amountInWords={isConverting ? '...' : amountInWords} />
      </div>
    </div>
  );
};

export default App;
