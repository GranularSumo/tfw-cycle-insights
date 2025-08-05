terraform {
  required_version = ">= 1.1.0"
  backend "http" {
    address        = "https://git.cardiff.ac.uk/api/v4/projects/24210/terraform/state/staging"
    lock_address   = "https://git.cardiff.ac.uk/api/v4/projects/24210/terraform/state/staging/lock"
    unlock_address = "https://git.cardiff.ac.uk/api/v4/projects/24210/terraform/state/staging/lock"
    lock_method    = "PUT"
    unlock_method  = "DELETE"

    username = var.gitlab_username
    password = var.gitlab_password
  }
  required_providers {
    openstack = {
      source  = "terraform-provider-openstack/openstack"
      version = "~> 1.35.0"
    }
    cloudinit = {
      source  = "hashicorp/cloudinit"
      version = "~> 2.3.0"
    }
  }
}

provider "openstack" {
  auth_url                = var.openstack_auth_url
  tenant_id               = var.openstack_project_id
  tenant_name             = var.openstack_project_name
  domain_name             = var.openstack_domain_name
  user_name               = var.openstack_user_name
  password                = var.openstack_password
  region                  = var.openstack_region
}

data "openstack_networking_floatingip_v2" "assign_ip" {
  address = var.predefined_floating_ip
}

resource "openstack_compute_secgroup_v2" "security_group" {
  name        = var.security_name
  description = var.security_description

  # SSH
  rule {
    from_port   = 22
    to_port     = 22
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # Frontend (React)
  rule {
    from_port   = 5173
    to_port     = 5173
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # Backend (Spring Boot)
  rule {
    from_port   = 8080
    to_port     = 8080
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # Python/YOLO service
  rule {
    from_port   = 8000
    to_port     = 8000
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # MariaDB
  rule {
    from_port   = 3306
    to_port     = 3306
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }
}

locals {
  docker_compose_content = templatefile("${path.module}/docker-compose.yml.tftpl", {
    spring_image = var.spring_image
    react_image  = var.react_image
    python_image = var.python_image
  })
}

data "cloudinit_config" "staging_config" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/cloud-config"
    content = yamlencode({
      write_files = [
        {
          path    = "/home/debian/docker-compose.yml"
          content = local.docker_compose_content
          owner   = "debian:debian"
          permissions = "0644"
        },
        {
          path    = "/home/debian/sql/schema.sql"
          content = file("${path.module}/../../spring-boot-application/src/main/resources/static/sql_scripts/schema.sql")
          owner   = "debian:debian"
          permissions = "0644"
        },
        {
          path    = "/home/debian/sql/data.sql"
          content = file("${path.module}/../../spring-boot-application/src/main/resources/static/sql_scripts/data.sql")
          owner   = "debian:debian"
          permissions = "0644"
        }
      ]
    })
  }

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/setup.sh.tftpl", {
      registry_url      = var.registry_url
      registry_user     = var.registry_user
      registry_password = var.registry_password
      spring_image      = var.spring_image
      react_image       = var.react_image
      python_image      = var.python_image
    })
  }
}

resource "openstack_compute_instance_v2" "instance_1" {
  name            = var.name
  image_name      = var.image
  flavor_name     = var.flavor
  security_groups = [openstack_compute_secgroup_v2.security_group.name]
  key_pair        = var.keypair
  user_data       = data.cloudinit_config.staging_config.rendered

  network {
    name = var.network
  }
}

resource "openstack_compute_floatingip_associate_v2" "floating_ip_1" {
  floating_ip = data.openstack_networking_floatingip_v2.assign_ip.address
  instance_id = openstack_compute_instance_v2.instance_1.id
}

output "public_ip" {
  description = "Public IP address of the server"
  value       = data.openstack_networking_floatingip_v2.assign_ip.address
}

output "service_urls" {
  description = "URLs for accessing services"
  value = {
    frontend = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:5173"
    backend  = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:8080"
    yolo     = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:8000"
  }
}

output "cloud_init_status_check" {
  description = "Command to check cloud-init status on the instance"
  value       = "ssh -i ~/.ssh/id_ed25519 debian@${data.openstack_networking_floatingip_v2.assign_ip.address} 'sudo cloud-init status'"
}
