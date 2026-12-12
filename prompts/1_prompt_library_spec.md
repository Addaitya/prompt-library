# Prompt library Specification and features

It is a chrome extension that store prompts for you.

## Storage
For each prompt following properties must be stored:
1. Title
2. Body(Prompt)
3. Created timestramp(createdAt)
4. Last accessed timestamp(lastAccessedAt)
5. Last updated(updatedAt)
6. PromptId

To store the prompt we will make use of `chrome.storage.local`. As limit is 10 MB. I need to keep limit of 500 prompt after that it is be prompted to delete the prompt to add more.
Prompt body limit must be 1024 words. (10240 characters)

## Searching

Just create a ui for search field. We will later implement its logic.


## Ordering of prompts
Filter must be there with follwing options:
1. createAt
2. lastAccessedAt(default)
3. updatedAt

Accending and decending option via arrow in filter option as standard tables have. Default order must be decending order.


## Icons
All icons must be svg. For now use icons what feels right for now.(search it on internet) We will later change it.


## UI

### UI order

1. Search field on top.
2. Extension title "Prompt Library", on left + icon to add new prompt and then three horizontal dots icon. 
    - Three horizontal dots icon will store the filter feature
    - On clicking on + icon it opens a form with title field and prompt body text area. just below the heading "Prompt Library". This must have a X icon on top right corner to close the form.
3. List of prompts
    - Each prompt box border is defined by shadow.
    - Each prompt box will have title on top and and first 10 words of prompt.
    - Clicking a prompt box copies the full prompt body and shows a notification that says "copied". Edit and delete icons do not copy.
    - Two icons on the line of title 
        - edit icon and delete icon.
        - edit icon opens a popup with to edit title and prompt body. It must have two options save and cancel.
        - on clicking delete icon it must ask for confirmation.




