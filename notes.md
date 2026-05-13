# to run the project : npm run dev
inshallah for the ui add some animated components(react)

-> min 14 we updated the title and the icon 
-> then updateing the nav bar
-> we chcanged the nav bar links thats it 
-> min 22 : updating hero sec text
-> min 32 modifiying the feature section content and icon
-> min 44 updating the footer data 
## beware of the footer links in the future inshallah 
# !!!!!! to be finished and polished in the future inshallah (it takes some time and ai)

-> min 47 configuring the pages routes 
login page is simply a component

-> min 50 doing the login page from prebuilt ui 
->1hour just finished setting up the login page , the softbackdrop is the background image 

->1.02.00 doing the generate page code 

->1.16.00 in the generate page for the input field of those aspect ration selector, style selector, color scheme selector we are going to make them as components
-> to 1.29 he just finished aspect ratio selector basically he its a react type he imported it showed them as icons in the frontend and also imoported a lot of assests from assets.tsx in the assets folder  

# any inserted text in the text area in the generated page will be encapsulated through some customized promptssss inshallah and alhamdulillah


-> 1.36.00 doing the style selector w ehave two records one for the style description u can changelater and for the style icons fl style descriptor.tsx fl return fama faza mta3 tailwind .join berjouliya semha


-> dont forget the style selectore text and the links at the footer 

-> 1.45 we move to the color scheme selector
    we already have the colorschemes in the assets 
### everything u see kinda random imported its problay in the assets
the component like the others is kinda crazy but in the end theyre all a lot of tailwind classes when reading the component look at the app at the same time 


## beware of suspicious imports 


-> 1.52 we move to the right panet of the generate page 
->1.59 doing the perview panel and maybe there the button will be added inshallah 
# when downloading the image doesnt work go to preview panel like 16

-> 2.04 finished preview panel


-> 2.6 is going to create a fetch function to provide the access to generate/ThumbnailId (like open a specific thumbnail from mygenerations)(in generate.tsx)
###  -> 2.7 also going to create the ai generation function

-> 2.17 doing the my generations page

-> 2.34 doing the mygenerations page details for each image 

# one thing to do inshallah is to change the thumb1-n like the image displayed when you open my generations page 


-> 2.43 just finished the my generations page and going to do the youtube layout page

-> too change any info in the yt preview page go and change the html in the assets.tsx

-> 2.48 we have a problem we open mygenerations page for exam we scroll to bottom than we go to generate page we still in the bottom of the new opened page : we fixed it in app.jsx using useEffect

# -> 2.50 frontend is completed in the tutorial what is missing (contact page, bottom urls, stripe payment, google signin, see how it works video, regenerate page(optional))


# now going to create the backend server
to create an express server using typescript go to his notes repo in his github (https://github.com/GreatStackDev/notes/blob/main/Basic_Express_with_Typescript.md)


# after setting up the server folder with basic config 
# -> 3.00 we are going to connect backend to mongodb

-> 3.09 we now finished setting up the express server with mongodb db 
-> now we are going to move to setting up user authontification


# first in order to store the user in the db we need to create the model first 

-> 3.15 finished creating the user.ts now hes going to add the functions to manipulate the user data
(for user authentification hes going to use express sessions)

-> 3.16 to encrypt the user password we are going to use package bcrypt    

->3.22 so we just added session to track the user authentification u can read server.ts and now we are going to create a controller 
in order to manipulate the user data 
-> 3.32 finished creating the register user that will register a user or create a new account for user after account creation the user will get saved in the db and it will also add the data into the reqeust session and will return the info in the response 
-> 3.22 now creating the controller for user login

-> 3.36 controller for user logout
-> 3.40 creating the verifyUser controller "now we have to protect the function we have to create a middleware that will get executed before executing this function" 
->3.40 middleware folder creation 
-> 3.42 finished the auth.ts middleware now going to create the auth routes (api routes)

-> 3.45 finished the authrouter(api routes) and we re going to add it to the main file (server.ts)

-> 3.53 finished testing all the apis now gonna create the controller for generating the thumbnail
-> first create the model

->4.01 finished creating the thumbnail model now going to create the controller inshallah
## for model generation u can either use gemini (for now to finish this) or wether qwen (100 image for $3.5) or tiktok new model for image creating (gives some 50 free images, and there is maybe some alibaba student subscription) .

-> 4.10 just created the ai.ts in the config folder now after installing (npm install @google/genai)
-> 4.14 prompt creation (see claude seedrun foldre for better guidance on prompt engineering)
-> 4.23 talks and sets up cloudinary
-> 4.27 finished setting up the env variable for cloudinary (and install its package npm install cloudinary)

-> 4.30 finished creating the thumController that will generate the image using gemini & upload the generated image on cloudinary and then save the cloudinary url in mongodb

-> 4.30 now creating the delete thumbnail function in the thumbController

-> 4.33 now we are going to create the routes using those controller functions of course   
-> 4.35 finished thumb router and going to add it to server.ts
-> 4.35 we are inshallah going to create the apis to get all thumbnails of a particular user and also gets an individual thumbnail of any particular user (the above were also apis)
-> 4.36 creating a new controller file for fetching thumbnail generation(s) of a user (UserController.ts)
-> 4.40 creating routes for the fetching apis (UserRoutes.ts) and then adding them to server.ts (he did not add protect middleware but if you want u can add it )

-> 4.42 testing all the apis using postman i can not proceed until fixing issue (testing hammamine inshallah) : alhamdullilah alkarim got the google api key

-> to get the api key go to : google ai studio api key

# paths {
    http://localhost:3000/api/auth/login 
    http://localhost:3000/api/user/thumbnails : to get all the user thumbnails
    http://localhost:3000/api/thumbnail/generate (for the logged in user)
}
for now ai studio is not working so should i need to switch to vertex ai (its in the same cloud platform) and inshalla things will be going (alghaniy shob7anah)
# alhamdullilah everything works now (most of the problems where from the cloudinary api it needed permissions, alhamdullilah)
# alhamdulillah

-> 4.52 finished working with server folder 
-> 4.53 connecting backend with frontend
adding new packages : axios(to make api calls)(npm install axios react-hot-toast(to display the toast notifications))

-> 4.54 creating .env in client to store the env variables for the api calls THEN create the configs folder in src
-> 4.56 created api.ts to be able to make api calls through axios
-> 4.57 create the context folder to manage global states and functions and basically tie frontend with backend
-> 5.13 after finishing the authcontext we will go to main.tsx and add the authprovider
-> 5.14 import the toaster in app.jsx to display the notifications
-> 5.15 now integrating the sign up functionality in the nav bar

-> 5.17 hes modifying the navbar the my generations button displayed only when the user is logged in but i want to keep it (as see generations) when for the non logged in user some dummy thumbnails will be displayed so i might have to create another page or just modify the useEffect function based on the isLogged in state (creating a page is more safe ; my thoughts for now) (push about down (make them 5 buttons) and replace it with the See Generations) 

-> 5.24 finished the navbar now we are going to add the functionality to the sign up and login form (modifications happens in login component)
-> 5.29 now we are going to add the functionality to the generate page so it will be working inshallah (go to the generate page)
-> 5.38 the generate page is being modified especially the generate func where we commented some of the dummy data fetching, remeber that inshallah you ll be using it 
-> 5.41 finished the generate.tsx now going to test it live in the web page
## for the stills login problem i just added some code into the authcontroller and the authcontext and kinda mask it in the hero section buy putting navigate instead of href so give it a consideration if you have time inshallah

-> 5.46 now in mygenerations finishing setting up the functions and removing the dummydata (u may need it later inshallah)
## im going to modify the herosection ishallah so when the user is logged in and click on start generating for free he should go to generate instead of login

-> added timestamps to the thumbnail schema
## when i open a thumb page and go back to generate i get the title already setted 
## like when i donaodd the image i get this title how to change it  give it to claude (for final output)

# now first of all adding the user photo 


# for recreate it kinda works but heres what im getting as an error : path Thumbnail validation failed: style: Path `style` is required.
also when u paset ea rulfetch it and display like the original site do 


