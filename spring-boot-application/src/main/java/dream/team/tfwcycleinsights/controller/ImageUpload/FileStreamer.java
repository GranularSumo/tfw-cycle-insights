package dream.team.tfwcycleinsights.controller.ImageUpload;


import org.springframework.core.io.InputStreamResource;

import java.io.IOException;
import java.io.InputStream;

//Needed for Spring to use multipart handling
public class FileStreamer extends InputStreamResource {
    private final String filename;

    public FileStreamer(InputStream inputStream, String filename) {
        super(inputStream);
        this.filename = filename;
    }

    @Override
    public String getFilename() {
        return filename;
    }

    //Length unknown for stream
    @Override
    public long contentLength() throws IOException {
        return -1;
    }
}
