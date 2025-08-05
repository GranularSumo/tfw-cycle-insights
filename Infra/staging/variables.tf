variable "flavor" {
  default = "m1.large"
}

variable "image" {
  default = "Debian 12 Bookworm"
}

variable "name" {
  default = "TfW Staging Environment"
}

variable "keypair" {
  default = "Laptop_keypair"
}

variable "network" {
  default = "default"
}

variable "predefined_floating_ip" {
  default = "10.72.97.238"
}

variable "security_description" {
  default = "Staging Environment Security Group"
}

variable "security_name" {
  default = "TfW Staging Environment Security"
}

variable "spring_image" {
  description = "Spring Boot Docker image"
  type        = string
}

variable "react_image" {
  description = "React Docker image"
  type        = string
}

variable "python_image" {
  description = "Python/YOLO Docker image"
  type        = string
}

variable "registry_url" {
  description = "Docker registry URL"
  type        = string
}

variable "registry_user" {
  description = "Docker registry username"
  type        = string
}

variable "registry_password" {
  description = "Docker registry password"
  type        = string
  sensitive   = true
}