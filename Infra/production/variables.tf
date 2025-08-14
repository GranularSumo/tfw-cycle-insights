variable "openstack_auth_url" {type = string}
variable "openstack_project_name" {type = string}
variable "openstack_user_name" {type = string}
variable "openstack_password" { sensitive = true }
variable "openstack_region" { default = "RegionOne" }
variable "openstack_project_id" { default = "eb8368cd465a4db6ae67dedcd7d3b9cc" }
variable "openstack_domain_name" { default = "cardiff.ac.uk" }

variable "image" { default = "Debian 12 Bookworm" }
variable "keypair" { default = "Laptop_keypair" }
variable "network" { default = "default" }

variable "spring_image" { type = string }
variable "react_image" { type = string }
variable "python_image" { type = string }
variable "calibrator_image" { type = string }
variable "registry_url" { type = string }
variable "deploy_user" { type = string }
variable "deploy_password" { 
  type = string
  sensitive = true 
}

variable "api_flavor" {default = "m1.small"}
variable "frontend_flavor" {default = "m1.small"}
variable "worker_flavor" {default = "m1.xlarge"}
variable "yolo_worker_count" {default = 7}
variable "calibrator_worker_count" {default = 1}

variable "database_url" {default = "10.72.96.139:3306"}
variable "frontend_floating_ip" {default = "10.72.99.61"}
variable "worker_lb_floating_ip" {default = "10.72.100.199"}
variable "pool" {default = "cscloud_private_floating"}