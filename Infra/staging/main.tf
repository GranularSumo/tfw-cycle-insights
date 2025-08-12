terraform {
  required_version = ">= 1.1.0"
  backend "http" {}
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



resource "openstack_compute_secgroup_v2" "security_group" {
  name        = var.security_name
  description = var.security_description

  # ssh
  rule {
    from_port   = 22
    to_port     = 22
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # frontend (react via nginx)
  rule {
    from_port   = 80
    to_port     = 80
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # backend (spring boot)
  rule {
    from_port   = 8080
    to_port     = 8080
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # python/yolo service
  rule {
    from_port   = 8000
    to_port     = 8000
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # camera calibrator service
  rule {
    from_port   = 8001
    to_port     = 8001
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }

  # mariadb
  rule {
    from_port   = 3306
    to_port     = 3306
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }
}

locals {
  docker_compose_content = templatefile("${path.module}/docker-compose.yml.tftpl", {
    spring_image     = var.spring_image
    react_image      = var.react_image
    python_image     = var.python_image
    calibrator_image = var.calibrator_image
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
#           owner   = "debian:debian"
          permissions = "0644"
        },
        {
          path    = "/home/debian/sql/01-schema.sql"
          content = file("${path.module}/../../spring-boot-application/src/main/resources/static/sql_scripts/schema.sql")
#           owner   = "debian:debian"
          permissions = "0644"
        },
        {
          path    = "/home/debian/sql/02-data.sql"
          content = file("${path.module}/../../spring-boot-application/src/main/resources/static/sql_scripts/data.sql")
#           owner   = "debian:debian"
          permissions = "0644"
        }
      ]
    })
  }

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/setup.sh.tftpl", {
      registry_url      = var.registry_url
      deploy_user       = var.deploy_user
      deploy_password   = var.deploy_password
      spring_image      = var.spring_image
      react_image       = var.react_image
      python_image      = var.python_image
      calibrator_image  = var.calibrator_image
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

data "openstack_networking_floatingip_v2" "assign_ip" {
  address = var.predefined_floating_ip
}

resource "openstack_compute_floatingip_associate_v2" "floating_ip_1" {
  floating_ip = data.openstack_networking_floatingip_v2.assign_ip.address
  instance_id = openstack_compute_instance_v2.instance_1.id
}

output "public_ip" {
  description = "public ip address of the server"
  value       = data.openstack_networking_floatingip_v2.assign_ip.address
}

output "service_urls" {
  description = "urls for accessing services"
  value = {
    frontend    = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:80"
    backend     = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:8080"
    yolo        = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:8000"
    calibrator  = "http://${data.openstack_networking_floatingip_v2.assign_ip.address}:8001"
  }
}

output "cloud_init_status_check" {
  description = "command to check cloud-init status on the instance"
  value       = "ssh -i ~/.ssh/id_ed25519 debian@${data.openstack_networking_floatingip_v2.assign_ip.address} 'sudo cloud-init status'"
}
