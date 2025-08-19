import { useContext, createContext, useState, useEffect } from "react";

const API_KEY = "AIzaSyDFYbjXjYtpe_oJsv8_y5EpKGzmPmt5g28";
const url =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent";

const ResponseContext = createContext();

function ResponseProvider({ children, prompt }) {
  const [res, setRes] = useState([]);
  const [isLoading, setIsloading] = useState(false);

  useEffect(
    function () {
      if (!prompt) return;

      async function fetchRes() {
        try {
          setIsloading(true);
          const response = await fetch(`${url}?key=${API_KEY}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],
            }),
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response}`);
          }

          const data = await response.json();
          setRes(data);
        } catch (error) {
          console.error("Error calling Gemini API:", error);

          setRes(null);
        } finally {
          setIsloading(false);
        }
      }
      fetchRes();
    },
    [prompt]
  );

  return (
    <ResponseContext.Provider
      value={{
        res,
        isLoading,
      }}
    >
      {children}
    </ResponseContext.Provider>
  );
}

function useApi() {
  const context = useContext(ResponseContext);

  if (context === undefined) {
    throw new console.error("Response context is used outside the res context");
  }
  return context;
}

export { ResponseProvider, useApi };
