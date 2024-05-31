const getTotalAudioDuration = async (audioFiles: File[]): Promise<number> => {
  let duration: number = 0;

  console.log("Audio files")
  console.log(audioFiles)

  for (const file of audioFiles) {
    const audio = new Audio(URL.createObjectURL(file));

    console.log("audio")
    console.log(audio)

    // Wait for the audio metadata to load
    await new Promise((resolve: any) => {
      audio.addEventListener("loadedmetadata", () => {
        const currentDuration = audio.duration;
        console.log(currentDuration);
        duration += currentDuration;
        resolve();
      });
    });
  }

  return duration;
};

export default getTotalAudioDuration;