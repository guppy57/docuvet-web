import useRequest from "@/hooks/useRequest";

interface UploadResponse {
  url: string;
  status: number;
  ok: boolean;
}

async function uploadAudioToS3(
  presignedUrl: string,
  file: File
): Promise<UploadResponse> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const uploadResponse = await fetch(presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Length": file.size.toString(),
      },
      body: bytes,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.log(errorText)
      throw new Error(
        `Upload failed with status: ${uploadResponse.status}, Error: ${errorText}`
      );
    }

    return {
      url: presignedUrl.split("?")[0],
      status: uploadResponse.status,
      ok: uploadResponse.ok,
    };
  } catch (error) {
    console.error("Error uploading audio:", error);
    throw error;
  }
}

function useAudio() {
  const { makeRequest } = useRequest();
  const API = process.env.NEXT_PUBLIC_API_URL!;

  const deleteAudioForDocustream = async (docustreamId: number) => {
    const url = `${API}/api/docustreams/${docustreamId}/audio`;
    return await makeRequest("DELETE", url);
  };

  const getPresignedUrl = async (docustreamId: number, length: number) => {
    const url = `${API}/api/docustreams/${docustreamId}/presigned-url?length=${length}`; 
    return await makeRequest("GET", url);
  };

  const uploadAudioForDocustream = async (docustreamId: number, files: File[], length: number) => {
    const response = await getPresignedUrl(docustreamId, length);
    const file = files[0];

    console.log(response);

    if (response.url === undefined || response.docustream === undefined) {
      throw new Error("Failed to get presigned URL");
    }

    const presignedUrl = response.url;
    const uploadResponse = await uploadAudioToS3(presignedUrl, file);

    if (!uploadResponse.ok) {
      throw new Error("Failed to upload audio");
    }
  };

  return { deleteAudioForDocustream, uploadAudioForDocustream };
}

export default useAudio;