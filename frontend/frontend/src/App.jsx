import { useState } from "react"
import axios from "axios"
import { Bar } from "react-chartjs-2"

function App() {

  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [chartData, setChartData] = useState(null)

  const uploadFile = async (e) => {

    const file = e.target.files[0]

    const formData = new FormData()

    formData.append("file", file)

    await axios.post("http://localhost:5000/upload", formData)

    alert("File uploaded successfully")

  }

  const askQuestion = async () => {

    const res = await axios.post("http://localhost:5000/query", {
      question
    })

    setAnswer(res.data.answer)

    if (res.data.chart) {

      const labels = Object.keys(res.data.chart)
      const values = Object.values(res.data.chart)

      setChartData({
        labels: labels,
        datasets: [
          {
            label: "Revenue",
            data: values
          }
        ]
      })

    }

  }

  return (

    <div style={{ padding: "40px", fontFamily: "Arial" }}>

      <h1>Talking Rabbitt 🐰</h1>

      <h3>Upload Sales Data (.txt)</h3>

      <input type="file" accept=".txt,.csv" onChange={uploadFile} />

      <br /><br />

      <input
        style={{ padding: "10px", width: "300px" }}
        placeholder="Ask a question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button
        style={{ marginLeft: "10px", padding: "10px" }}
        onClick={askQuestion}
      >
        Ask
      </button>

      <h3>{answer}</h3>

      {chartData && <Bar data={chartData} />}

    </div>

  )

}

export default App