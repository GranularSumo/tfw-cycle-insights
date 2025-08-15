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

resource "openstack_compute_secgroup_v2" "prod_frontend_sg" {
  name = "production-frontend"
  description = "Security group for production frontend"

  rule {
    from_port = 22
    to_port = 22
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 80
    to_port = 80
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }
}

resource "openstack_compute_secgroup_v2" "prod_api_sg" {
  name = "production-api"
  description = "Security group for production API"

  rule {
    from_port = 22
    to_port = 22
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 8080
    to_port = 8080
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }
}


resource "openstack_compute_secgroup_v2" "prod_detector_sg" {
  name = "production-detector"
  description = "Security group for production detector workers"

  rule {
    from_port = 22
    to_port = 22
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 8000
    to_port = 8000
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }
}

resource "openstack_compute_secgroup_v2" "prod_calibrator_sg" {
  name = "production-calibrator"
  description = "Security group for production calibrator workers"

  rule {
    from_port = 22
    to_port = 22
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 8001
    to_port = 8001
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }
}

resource "openstack_compute_secgroup_v2" "prod_worker_lb_sg" {
  name = "production-worker-load-balancer"
  description = "Security group for production worker load balancer"

  rule {
    from_port = 22
    to_port = 22
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 8000
    to_port = 8000
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

  rule {
    from_port = 8001
    to_port = 8001
    ip_protocol = "tcp"
    cidr = "0.0.0.0/0"
  }

}


data "cloudinit_config" "frontend_init" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/init_frontend.sh.tftpl", {
      registry_url      = var.registry_url
      registry_user     = var.deploy_user
      registry_password = var.deploy_password
      react_image       = var.react_image
      api_ip            = openstack_networking_floatingip_v2.api_floating_ip.address
    })
  }
}

resource "openstack_compute_instance_v2" "frontend_instance" {
  name            = "production-frontend"
  image_name      = var.image
  flavor_name     = var.frontend_flavor
  security_groups = [openstack_compute_secgroup_v2.prod_frontend_sg.name]
  key_pair        = var.keypair
  user_data       = data.cloudinit_config.frontend_init.rendered

  network {
    name = var.network
  }

  depends_on = [openstack_networking_floatingip_v2.api_floating_ip]
}

data "cloudinit_config" "api_init" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/init_api.sh.tftpl", {
      registry_url      = var.registry_url
      registry_user     = var.deploy_user
      registry_password = var.deploy_password
      spring_image      = var.spring_image
      database_url      = var.database_url
      worker_lb_ip      = openstack_networking_floatingip_v2.worker_lb_floating_ip.address
    })
  }
}

resource "openstack_compute_instance_v2" "api_instance" {
  name            = "production-api"
  image_name      = var.image
  flavor_name     = var.api_flavor
  security_groups = [openstack_compute_secgroup_v2.prod_api_sg.name]
  key_pair        = var.keypair
  user_data       = data.cloudinit_config.api_init.rendered

  network {
    name = var.network
  }

  depends_on = [openstack_networking_floatingip_v2.worker_lb_floating_ip]
}

data "cloudinit_config" "detector_init" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/init_yolo_worker.sh.tftpl", {
      registry_url      = var.registry_url
      registry_user     = var.deploy_user
      registry_password = var.deploy_password
      python_image      = var.python_image
      api_private_ip    = openstack_compute_instance_v2.api_instance.network[0].fixed_ip_v4
    })
  }
}

resource "openstack_compute_instance_v2" "detector_instance" {
  count           = var.yolo_worker_count
  name            = "production-detector-${count.index + 1}"
  image_name      = var.image
  flavor_name     = var.worker_flavor
  security_groups = [openstack_compute_secgroup_v2.prod_detector_sg.name]
  key_pair        = var.keypair
  user_data       = data.cloudinit_config.detector_init.rendered

  network {
    name = var.network
  }

  depends_on = [openstack_compute_instance_v2.api_instance]
}

data "cloudinit_config" "calibrator_init" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/init_calibrator_worker.sh.tftpl", {
      registry_url      = var.registry_url
      registry_user     = var.deploy_user
      registry_password = var.deploy_password
      calibrator_image  = var.calibrator_image
      api_private_ip    = openstack_compute_instance_v2.api_instance.network[0].fixed_ip_v4
    })
  }
}

resource "openstack_compute_instance_v2" "calibrator_instance" {
  count           = var.calibrator_worker_count
  name            = "production-calibrator-${count.index + 1}"
  image_name      = var.image
  flavor_name     = var.worker_flavor
  security_groups = [openstack_compute_secgroup_v2.prod_calibrator_sg.name]
  key_pair        = var.keypair
  user_data       = data.cloudinit_config.calibrator_init.rendered

  network {
    name = var.network
  }

  depends_on = [openstack_compute_instance_v2.api_instance]
}

data "cloudinit_config" "lb_init" {
  gzip          = false
  base64_encode = false

  part {
    content_type = "text/x-shellscript"
    content = templatefile("${path.module}/init_lb.sh.tftpl", {
      nginx_config = templatefile("${path.module}/nginx-worker.conf.tftpl", {
        detector_worker_ips   = openstack_compute_instance_v2.detector_instance[*].network[0].fixed_ip_v4
        calibrator_worker_ips = openstack_compute_instance_v2.calibrator_instance[*].network[0].fixed_ip_v4
      })
    })
  }
}

resource "openstack_compute_instance_v2" "worker_lb_instance" {
  name = "production-worker-load-balancer"
  image_name = var.image
  flavor_name = var.api_flavor
  security_groups = [openstack_compute_secgroup_v2.prod_worker_lb_sg.name]
  key_pair = var.keypair
  user_data = data.cloudinit_config.lb_init.rendered

  network {
    name = var.network
  }

  depends_on = [
    openstack_compute_instance_v2.detector_instance,
    openstack_compute_instance_v2.calibrator_instance
  ]
}

data "openstack_networking_floatingip_v2" "assign_frontend_ip" {
  address = var.frontend_floating_ip
}

resource "openstack_networking_floatingip_v2" "worker_lb_floating_ip" {
  pool = var.pool
}

resource "openstack_networking_floatingip_v2" "api_floating_ip" {
  pool = var.pool
}

resource "openstack_compute_floatingip_associate_v2" "frontend_ip" {
  floating_ip = data.openstack_networking_floatingip_v2.assign_frontend_ip.address
  instance_id = openstack_compute_instance_v2.frontend_instance.id
}

resource "openstack_compute_floatingip_associate_v2" "api_ip" {
  floating_ip = openstack_networking_floatingip_v2.api_floating_ip.address
  instance_id = openstack_compute_instance_v2.api_instance.id
}

resource "openstack_compute_floatingip_associate_v2" "worker_lb_ip" {
  floating_ip = openstack_networking_floatingip_v2.worker_lb_floating_ip.address
  instance_id = openstack_compute_instance_v2.worker_lb_instance.id
}



