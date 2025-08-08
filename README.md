# TFW Dissertation Project

[![Pipeline Status](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/badges/main/pipeline.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/pipelines?page=1&scope=all&ref=main)
[![coverage report](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/badges/main/coverage.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/commits/main) 
[![Latest Release](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/badges/release.svg)](https://git.cardiff.ac.uk/c24023996/tfw-transport-information/-/releases) 

## How to access the app:

[Staging environment frontend](http://10.72.97.238/80)

If there are issues with the staging environment and the app version needs reverting:

1. Find the pipeline id that you want to revert to.
2. Go to the pipelines page and click new pipeline.
3. Enter STAGING_IMAGE_TAG as the variable name, and the pipeline id as the value.
4. Run the pipeline.