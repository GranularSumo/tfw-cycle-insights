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

variable "openstack_auth_url" {
  description = "OpenStack authentication URL"
  type        = string
}

variable "openstack_project_name" {
  description = "OpenStack project name"
  type        = string
}

variable "openstack_user_name" {
  description = "OpenStack username"
  type        = string
}

variable "openstack_password" {
  description = "OpenStack password"
  type        = string
  sensitive   = true
}

variable "openstack_region" {
  description = "OpenStack region"
  type        = string
  default     = "RegionOne"
}

variable "openstack_project_id" {
  type = string
  default = "eb8368cd465a4db6ae67dedcd7d3b9cc"
}


variable "openstack_domain_name" {
  type = string
  default = "cardiff.ac.uk"
}

variable "gitlab_username" {
  description = "gitlab username"
  type = string
}

variable "gitlab_password" {
  description = "gitlab access token."
  type = string
}

variable "compose_version" {
  description = "Docker compose version to install"
  type = string
  default = 2.33.0
}