I need to create a playground for the blog generation feature.  the playground will be a editor where the prompt for generating seeds are displayed.
there will be button which say collect. when click , there will be collect mode enabled shown near the button and a global state of collect mode is updated. 

# Purpose of the collect mode is to select sentences along with the document name.
After the collect mode is enabled, the md renders in the webpages will have a border and when the user clicks on a sentence, it will be selected and the sentence along with the document name will be added to the playground

eg:

document uid : sdfsdfdwrerdsfwdfsfd
- gemini is the best model ever.

on clicking the point a line will be added to the playground, which will be like

- gemini is the best model ever. [sdfsdfdwrerdsfwdfsfd]

this new line added is not editable , but it can be removed using backspace or delete key. or a cross button next to it.

# user can type into playground and add new lines. 

after enough context is collected, there will be a button which say generate. when click , the playground content will be sent to the LLM and the LLM will generate seeds based on the context. 
the seed generation part will be handled later, I need to develop api to the seed playground data to be saved using the API , generate endpoints , setup database schema etc. which are needed for it, playground will be only a single document. which will be replaced with another when the current one get converted to seeds. so keep in mind, it will be a single document always.

