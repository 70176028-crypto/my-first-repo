# Start from the official Nginx image (a small web server)
FROM nginx:alpine

# Replace the default Nginx settings with our own
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy our website files into the folder Nginx serves
COPY index.html style.css script.js /usr/share/nginx/html/

# The website runs on port 80 inside the container
EXPOSE 80
