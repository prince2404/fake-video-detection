// Get all the elements we need
const video = document.getElementById('video');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const downloadBtn = document.getElementById('downloadBtn');
const status = document.getElementById('status');

// Variables to store recording data
let mediaRecorder;
let recordedChunks = [];

// Generate unique ID function
function generateUniqueId() {
    return Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

// Start the camera when page loads
async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
    });
    video.srcObject = stream;
}

startCamera();

// When user clicks "Start Recording"
startBtn.addEventListener('click', () => {
    recordedChunks = [];
    const stream = video.srcObject;
    mediaRecorder = new MediaRecorder(stream);
    
    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };
    
    mediaRecorder.onstop = () => {
        downloadBtn.disabled = false;
        status.innerHTML = 'Recording stopped! Click "Download Video" to save';
        status.classList.remove('recording');
    };
    
    mediaRecorder.start();
    
    startBtn.disabled = true;
    stopBtn.disabled = false;
    downloadBtn.disabled = true;
    status.innerHTML = '🔴 Recording...';
    status.classList.add('recording');
});

// When user clicks "Stop Recording"
stopBtn.addEventListener('click', () => {
    mediaRecorder.stop();
    startBtn.disabled = false;
    stopBtn.disabled = true;
});

// When user clicks "Download Video"
downloadBtn.addEventListener('click', async () => {
    // Generate unique ID
    const uniqueId = generateUniqueId();
    
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `video-${uniqueId}.webm`;
    
    a.click();
    URL.revokeObjectURL(url);
    
    // Save ID to database
    await saveToDatabase(uniqueId);
    
    status.innerHTML = `Video downloaded! ID: ${uniqueId}`;
});

// Function to save unique ID to database
async function saveToDatabase(videoId) {
    const response = await fetch('http://localhost:3000/api/save-video', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            video_id: videoId,
            recorded_at: new Date().toISOString()
        })
    });
    
    const result = await response.json();
    
    if (result.success) {
        console.log('Video ID saved to database!');
    } else {
        console.log('Failed to save to database');
    }
}