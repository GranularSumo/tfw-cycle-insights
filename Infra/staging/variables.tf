variable "flavor" { default = "m1.large" }
variable "image" { default = "Debian 12 Bookworm" }
variable "name" { default = "TfW Staging Environment" }

variable "keypair" { default = "Laptop_keypair" }
variable "network" { default = "default" }

variable "predefined_floating_ip" { default = "10.72.97.238" }
variable "init_script" { default = "./staging_environment.sh" }
variable "security_description" { default = "Stagin Environment Security Group" }
variable "security_name" { default = "TfW Staging Environment Security" }
